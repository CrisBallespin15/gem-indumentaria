import { test } from 'node:test'
import assert from 'node:assert/strict'
import { armarPreferencia, elegirLink, estadoDelPago, cabecerasCors, vueltaPara, URL_TIENDA } from './logica.js'

const pedido = {
  items: [{ nombre: 'Chomba', colegio: 'San José', talle: '10', cant: 2, precio: 15000 }],
  envio: 3000,
  descuento: 3000,
  total: 30000,
  medioPago: 'mp_dinero',
  cuotas: 1,
}

test('armarPreferencia: un renglón por el total, en pesos, con la referencia', () => {
  const p = armarPreferencia(pedido, 'ref-1')
  assert.equal(p.items.length, 1)
  const { title, quantity, unit_price, currency_id } = p.items[0]
  assert.deepEqual({ title, quantity, unit_price, currency_id }, { title: 'Pedido GEM Indumentaria', quantity: 1, unit_price: 30000, currency_id: 'ARS' })
  assert.equal(p.external_reference, 'ref-1')
  assert.equal(p.back_urls, undefined)
  assert.equal(p.auto_return, undefined)
})

test('armarPreferencia: con dinero en cuenta excluye tarjetas y demás tipos', () => {
  const ids = armarPreferencia(pedido, 'r').payment_methods.excluded_payment_types.map((t) => t.id)
  assert.deepEqual(ids.sort(), ['credit_card', 'crypto_transfer', 'debit_card', 'digital_currency', 'prepaid_card', 'ticket'])
  assert.ok(!ids.includes('account_money'))
})

test('armarPreferencia: con tarjeta no excluye nada y permite hasta 6 cuotas', () => {
  const pm = armarPreferencia({ ...pedido, medioPago: 'tarjeta', cuotas: 3 }, 'r').payment_methods
  assert.equal(pm.excluded_payment_types, undefined)
  assert.equal(pm.installments, 6)
})

test('armarPreferencia: rechaza pedido vacío o sin total', () => {
  assert.throws(() => armarPreferencia({ ...pedido, items: [] }, 'r'), /Pedido inválido/)
  assert.throws(() => armarPreferencia({ ...pedido, total: 0 }, 'r'), /Pedido inválido/)
})

test('elegirLink: TEST- usa sandbox, el resto init_point', () => {
  const pref = { init_point: 'https://prod', sandbox_init_point: 'https://sandbox' }
  assert.equal(elegirLink(pref, 'TEST-123'), 'https://sandbox')
  assert.equal(elegirLink(pref, 'APP_USR-123'), 'https://prod')
})

test('estadoDelPago: sin resultados es nada', () => {
  assert.deepEqual(estadoDelPago({ results: [] }, 30000), { estado: 'nada' })
})

test('estadoDelPago: aprobado con el monto justo', () => {
  assert.deepEqual(estadoDelPago({ results: [{ id: 9, status: 'approved', transaction_amount: 30000 }] }, 30000), { estado: 'aprobado', pagoId: 9 })
})

test('estadoDelPago: aprobado por otro monto es revisar', () => {
  assert.equal(estadoDelPago({ results: [{ id: 9, status: 'approved', transaction_amount: 100 }] }, 30000).estado, 'revisar')
})

test('estadoDelPago: rechazado y después aprobado gana aprobado', () => {
  const r = estadoDelPago({
    results: [
      { id: 1, status: 'rejected', transaction_amount: 30000 },
      { id: 2, status: 'approved', transaction_amount: 30000 },
    ],
  }, 30000)
  assert.deepEqual(r, { estado: 'aprobado', pagoId: 2 })
})

test('estadoDelPago: in_process/pending es pendiente; rejected/cancelled es rechazado', () => {
  assert.equal(estadoDelPago({ results: [{ id: 1, status: 'in_process', transaction_amount: 30000 }] }, 30000).estado, 'pendiente')
  assert.equal(estadoDelPago({ results: [{ id: 1, status: 'cancelled', transaction_amount: 30000 }] }, 30000).estado, 'rechazado')
})

test('cabecerasCors: permite GitHub Pages y localhost con cualquier puerto', () => {
  for (const origen of ['https://crisballespin15.github.io', 'http://localhost:5173', 'http://127.0.0.1:4173', 'http://localhost']) {
    const h = cabecerasCors(origen)
    assert.equal(h['Access-Control-Allow-Origin'], origen)
    assert.equal(h['Access-Control-Allow-Methods'], 'GET, POST, OPTIONS')
    assert.equal(h['Access-Control-Allow-Headers'], 'Content-Type')
    assert.equal(h.Vary, 'Origin')
  }
})

test('cabecerasCors: no permite otros orígenes', () => {
  for (const origen of ['https://evil.example', 'https://crisballespin15.github.io.evil.com', 'http://crisballespin15.github.io', 'http://localhost.evil.com', null]) {
    const h = cabecerasCors(origen)
    assert.equal(h['Access-Control-Allow-Origin'], undefined)
    assert.equal(h.Vary, 'Origin')
  }
})

test('vueltaPara: solo la tienda publicada recibe vuelta', () => {
  assert.equal(vueltaPara('https://crisballespin15.github.io'), 'https://crisballespin15.github.io/gem-indumentaria/')
  assert.equal(URL_TIENDA, 'https://crisballespin15.github.io/gem-indumentaria/')
  for (const origen of ['http://localhost:5173', 'https://evil.example', 'https://crisballespin15.github.io.evil.com', null, undefined]) {
    assert.equal(vueltaPara(origen), undefined)
  }
})

test('armarPreferencia: con vuelta agrega back_urls y auto_return', () => {
  const p = armarPreferencia(pedido, 'r', { vuelta: URL_TIENDA })
  assert.deepEqual(p.back_urls, { success: URL_TIENDA, failure: URL_TIENDA, pending: URL_TIENDA })
  assert.equal(p.auto_return, 'approved')
})

test('armarPreferencia: los datos del cliente no viajan a Mercado Pago', () => {
  const conCliente = { ...pedido, cliente: { nombre: 'Ana Pérez', celular: '3815550001', direccion: 'Calle Falsa 123' } }
  for (const p of [armarPreferencia(conCliente, 'r'), armarPreferencia(conCliente, 'r', { vuelta: URL_TIENDA })]) {
    const enviado = JSON.stringify(p)
    for (const dato of ['Ana Pérez', '3815550001', 'Calle Falsa']) assert.ok(!enviado.includes(dato), dato)
  }
})
