import { test } from 'node:test'
import assert from 'node:assert/strict'
import { preferenciaDeLaVuelta, anotarCobro, quitarCobro, cobroDeLaVuelta } from '../src/vueltaMp.js'

test('preferenciaDeLaVuelta: toma el preference_id que agrega Mercado Pago', () => {
  assert.equal(preferenciaDeLaVuelta('?collection_id=1&collection_status=approved&status=approved&preference_id=123-abc&site_id=MLA'), '123-abc')
})

test('preferenciaDeLaVuelta: sin preference_id es null', () => {
  assert.equal(preferenciaDeLaVuelta(''), null)
  assert.equal(preferenciaDeLaVuelta('?x=1'), null)
  assert.equal(preferenciaDeLaVuelta('?preference_id='), null)
})

const cobro = (ref) => ({ ref, url: `https://mp/${ref}`, datos: { total: 1, cliente: { nombre: 'Ana' } } })

test('cobroDeLaVuelta: encuentra el cobro si se creó en este navegador', () => {
  const anotados = anotarCobro(null, cobro('PREF-1'))
  assert.deepEqual(cobroDeLaVuelta('PREF-1', anotados), cobro('PREF-1'))
})

test('cobroDeLaVuelta: un link ajeno, sin vuelta o con la memoria rota no encuentra nada', () => {
  const anotados = anotarCobro(null, cobro('PREF-1'))
  assert.equal(cobroDeLaVuelta('DE-OTRO', anotados), null)
  assert.equal(cobroDeLaVuelta(null, anotados), null)
  assert.equal(cobroDeLaVuelta('PREF-1', '{roto'), null)
  assert.equal(cobroDeLaVuelta('PREF-1', '{"no":"es lista"}'), null)
})

test('anotarCobro: guarda los últimos 10 y no repite; quitarCobro lo borra', () => {
  let anotados = null
  for (let i = 1; i <= 12; i++) anotados = anotarCobro(anotados, cobro(`P${i}`))
  anotados = anotarCobro(anotados, { ...cobro('P12'), url: 'https://mp/nuevo' })
  const lista = JSON.parse(anotados)
  assert.equal(lista.length, 10)
  assert.equal(cobroDeLaVuelta('P1', anotados), null)
  assert.equal(cobroDeLaVuelta('P12', anotados).url, 'https://mp/nuevo')
  assert.equal(cobroDeLaVuelta('P5', quitarCobro(anotados, 'P5')), null)
  assert.equal(JSON.parse(quitarCobro(anotados, 'P5')).length, 9)
})

test('cobroDeLaVuelta: si no está anotado, usa el pedido de la pestaña que creó ese cobro', () => {
  const datos = { total: 22050, cliente: { nombre: 'Ana' } }
  const pestana = { pago: JSON.stringify({ ref: 'PREF-1', url: 'https://mp/1', vuelve: true }), checkout: JSON.stringify(datos) }
  assert.deepEqual(cobroDeLaVuelta('PREF-1', null, pestana), { ref: 'PREF-1', url: 'https://mp/1', datos })
})

test('cobroDeLaVuelta: la pestaña no sirve si creó otro cobro, si no tiene pedido o si está rota', () => {
  const checkout = JSON.stringify({ total: 1 })
  assert.equal(cobroDeLaVuelta('PREF-1', null, { pago: JSON.stringify({ ref: 'OTRO' }), checkout }), null)
  assert.equal(cobroDeLaVuelta('PREF-1', null, { pago: JSON.stringify({ ref: 'PREF-1' }), checkout: null }), null)
  assert.equal(cobroDeLaVuelta('PREF-1', null, { pago: '{roto', checkout }), null)
  assert.equal(cobroDeLaVuelta('PREF-1', null, { pago: null, checkout }), null)
})

test('cobroDeLaVuelta: lo anotado en el navegador gana sobre la pestaña', () => {
  const anotados = anotarCobro(null, cobro('PREF-1'))
  const pestana = { pago: JSON.stringify({ ref: 'PREF-1', url: 'https://mp/viejo' }), checkout: JSON.stringify({ total: 999 }) }
  assert.deepEqual(cobroDeLaVuelta('PREF-1', anotados, pestana), cobro('PREF-1'))
})
