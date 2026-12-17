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
