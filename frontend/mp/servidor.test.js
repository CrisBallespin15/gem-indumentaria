import { test } from 'node:test'
import assert from 'node:assert/strict'
import { crearServidorMp } from './servidor.js'

const pedido = {
  items: [{ nombre: 'Chomba', colegio: 'San José', talle: '10', cant: 2, precio: 15000 }],
  envio: 3000,
  descuento: 3000,
  total: 30000,
  medioPago: 'mp_dinero',
  cuotas: 1,
}

const usuarioPrueba = { id: 1, nickname: 'TESTUSER123', tags: ['test_user', 'normal'] }
const usuarioReal = { id: 2, nickname: 'GEMSS', tags: ['normal'] }

// fetch falso: responde según la URL y anota cada llamada
function falsoFetch(rutas) {
  const llamadas = []
  const fetch = async (url, opciones = {}) => {
    const u = new URL(url)
    llamadas.push({ ruta: u.pathname, url: u, metodo: opciones.method || 'GET', cuerpo: opciones.body ? JSON.parse(opciones.body) : undefined })
    const r = rutas[`${opciones.method || 'GET'} ${u.pathname}`]
    const [status, datos] = r ? (typeof r === 'function' ? r(u, opciones) : r) : [404, { message: 'not found' }]
    return { ok: status < 400, status, json: async () => datos }
  }
  return { fetch, llamadas }
}

const atender = (servidor, metodo, ruta, { query = '', cuerpo, origen } = {}) =>
  servidor.atender({ metodo, ruta, query: new URLSearchParams(query), leerCuerpo: async () => cuerpo, origen })

test('estado: listo con clave de prueba', async () => {
  const { fetch } = falsoFetch({ 'GET /users/me': [200, usuarioPrueba] })
  const r = await atender(crearServidorMp({ token: 'APP_USR-x', fetch }), 'GET', '/estado')
  assert.deepEqual(r, { status: 200, datos: { listo: true } })
})

test('estado: no listo con clave de cuenta real', async () => {
  const { fetch } = falsoFetch({ 'GET /users/me': [200, usuarioReal] })
  const r = await atender(crearServidorMp({ token: 'APP_USR-x', fetch }), 'GET', '/estado')
  assert.deepEqual(r.datos, { listo: false })
})

test('estado: no listo sin clave ni si /users/me falla', async () => {
  const sinClave = falsoFetch({ 'GET /users/me': [200, usuarioPrueba] })
  assert.deepEqual((await atender(crearServidorMp({ token: undefined, fetch: sinClave.fetch }), 'GET', '/estado')).datos, { listo: false })
  assert.equal(sinClave.llamadas.length, 0)
  const falla = falsoFetch({ 'GET /users/me': [401, { message: 'invalid token' }] })
  assert.deepEqual((await atender(crearServidorMp({ token: 'APP_USR-x', fetch: falla.fetch }), 'GET', '/estado')).datos, { listo: false })
})

test('preferencia: con clave real responde 503 y no crea nada', async () => {
  const { fetch, llamadas } = falsoFetch({ 'GET /users/me': [200, usuarioReal], 'POST /checkout/preferences': [201, { id: 'PREF-1' }] })
  const r = await atender(crearServidorMp({ token: 'APP_USR-x', fetch }), 'POST', '/preferencia', { cuerpo: pedido })
  assert.equal(r.status, 503)
  assert.equal(r.datos.error, 'Solo se aceptan claves de prueba')
  assert.ok(!llamadas.some((l) => l.ruta === '/checkout/preferences'))
})

test('preferencia: devuelve el id de la preferencia como ref', async () => {
  const { fetch, llamadas } = falsoFetch({
    'GET /users/me': [200, usuarioPrueba],
    'POST /checkout/preferences': [201, { id: 'PREF-1', init_point: 'https://mp/redirect', sandbox_init_point: 'https://mp/sandbox' }],
  })
  const r = await atender(crearServidorMp({ token: 'APP_USR-x', fetch }), 'POST', '/preferencia', { cuerpo: pedido })
  assert.deepEqual(r, { status: 200, datos: { ref: 'PREF-1', url: 'https://mp/redirect', vuelve: false } })
  assert.equal(llamadas.find((l) => l.ruta === '/checkout/preferences').cuerpo.back_urls, undefined)
  const enviado = llamadas.find((l) => l.ruta === '/checkout/preferences').cuerpo
  assert.equal(typeof enviado.external_reference, 'string')
  assert.ok(enviado.external_reference.length > 0)
  assert.equal(enviado.items[0].unit_price, 30000)
})

test('pago: lee la preferencia y busca por su external_reference', async () => {
  const { fetch, llamadas } = falsoFetch({
    'GET /checkout/preferences/PREF-1': [200, { id: 'PREF-1', external_reference: 'EXT-1', items: [{ unit_price: 30000 }] }],
    'GET /v1/payments/search': [200, { results: [{ id: 7, status: 'approved', transaction_amount: 30000 }] }],
  })
  const r = await atender(crearServidorMp({ token: 'APP_USR-x', fetch }), 'GET', '/pago', { query: 'ref=PREF-1' })
  assert.deepEqual(r, { status: 200, datos: { estado: 'aprobado', pagoId: 7 } })
  const busqueda = llamadas.find((l) => l.ruta === '/v1/payments/search')
  assert.equal(busqueda.url.searchParams.get('external_reference'), 'EXT-1')
})

test('pago: sin ref es 400; preferencia inexistente es 502', async () => {
  const { fetch } = falsoFetch({})
  const servidor = crearServidorMp({ token: 'APP_USR-x', fetch })
  assert.equal((await atender(servidor, 'GET', '/pago')).status, 400)
  const r = await atender(servidor, 'GET', '/pago', { query: 'ref=NO-EXISTE' })
  assert.equal(r.status, 502)
  assert.ok(!JSON.stringify(r.datos).includes('APP_USR'))
})

test('ruta desconocida es 404', async () => {
  const { fetch } = falsoFetch({})
  const r = await atender(crearServidorMp({ token: 'APP_USR-x', fetch }), 'GET', '/otra')
  assert.equal(r.status, 404)
})

test('preferencia: desde la tienda publicada arma la vuelta', async () => {
  const { fetch, llamadas } = falsoFetch({
    'GET /users/me': [200, usuarioPrueba],
    'POST /checkout/preferences': [201, { id: 'PREF-2', init_point: 'https://mp/redirect' }],
  })
  const r = await atender(crearServidorMp({ token: 'APP_USR-x', fetch }), 'POST', '/preferencia', { cuerpo: pedido, origen: 'https://crisballespin15.github.io' })
  assert.deepEqual(r.datos, { ref: 'PREF-2', url: 'https://mp/redirect', vuelve: true })
  const enviado = llamadas.find((l) => l.ruta === '/checkout/preferences').cuerpo
  assert.equal(enviado.back_urls.success, 'https://crisballespin15.github.io/gem-indumentaria/')
  assert.equal(enviado.auto_return, 'approved')
})

test('pago: aprobado devuelve el pedido guardado en el cobro', async () => {
  const guardado = { items: [{ nombre: 'Chomba', cant: 1, precio: 30000 }], total: 30000, cliente: { nombre: 'Ana' } }
  const { fetch } = falsoFetch({
    'GET /checkout/preferences/PREF-1': [200, { id: 'PREF-1', external_reference: 'EXT-1', items: [{ unit_price: 30000 }], metadata: { pedido_gem: JSON.stringify(guardado) } }],
    'GET /v1/payments/search': [200, { results: [{ id: 7, status: 'approved', transaction_amount: 30000 }] }],
  })
  const r = await atender(crearServidorMp({ token: 'APP_USR-x', fetch }), 'GET', '/pago', { query: 'ref=PREF-1' })
  assert.deepEqual(r.datos, { estado: 'aprobado', pagoId: 7, pedido: guardado })
})

test('pago: sin aprobar, o con el pedido roto, no devuelve pedido', async () => {
  const pref = (metadata) => [200, { id: 'PREF-1', external_reference: 'EXT-1', items: [{ unit_price: 30000 }], metadata }]
  const rechazado = falsoFetch({
    'GET /checkout/preferences/PREF-1': pref({ pedido_gem: JSON.stringify({ total: 30000 }) }),
    'GET /v1/payments/search': [200, { results: [{ id: 8, status: 'rejected', transaction_amount: 30000 }] }],
  })
  assert.deepEqual((await atender(crearServidorMp({ token: 'APP_USR-x', fetch: rechazado.fetch }), 'GET', '/pago', { query: 'ref=PREF-1' })).datos, { estado: 'rechazado' })
  const roto = falsoFetch({
    'GET /checkout/preferences/PREF-1': pref({ pedido_gem: '{roto' }),
    'GET /v1/payments/search': [200, { results: [{ id: 9, status: 'approved', transaction_amount: 30000 }] }],
  })
  assert.deepEqual((await atender(crearServidorMp({ token: 'APP_USR-x', fetch: roto.fetch }), 'GET', '/pago', { query: 'ref=PREF-1' })).datos, { estado: 'aprobado', pagoId: 9 })
})
