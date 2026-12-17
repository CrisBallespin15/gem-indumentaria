import { test } from 'node:test'
import assert from 'node:assert/strict'
import { preferenciaDeLaVuelta, retomarVuelta, pedidoParaConfirmar } from '../src/vueltaMp.js'

test('preferenciaDeLaVuelta: toma el preference_id que agrega Mercado Pago', () => {
  assert.equal(preferenciaDeLaVuelta('?collection_id=1&collection_status=approved&status=approved&preference_id=123-abc&site_id=MLA'), '123-abc')
})

test('preferenciaDeLaVuelta: sin preference_id es null', () => {
  assert.equal(preferenciaDeLaVuelta(''), null)
  assert.equal(preferenciaDeLaVuelta('?x=1'), null)
  assert.equal(preferenciaDeLaVuelta('?preference_id='), null)
})

test('retomarVuelta: retoma el pago que volvió aunque esta pestaña no lo haya guardado', () => {
  assert.equal(retomarVuelta(null, null), null)
  assert.deepEqual(retomarVuelta('PREF-1', JSON.stringify({ ref: 'PREF-1', url: 'https://mp/1' })), { ref: 'PREF-1', url: 'https://mp/1', vuelve: true, propio: true })
  assert.deepEqual(retomarVuelta('PREF-1', null), { ref: 'PREF-1', url: null, vuelve: true, propio: false })
  assert.deepEqual(retomarVuelta('PREF-1', JSON.stringify({ ref: 'OTRO', url: 'https://mp/otro' })), { ref: 'PREF-1', url: null, vuelve: true, propio: false })
  assert.deepEqual(retomarVuelta('PREF-1', '{roto'), { ref: 'PREF-1', url: null, vuelve: true, propio: false })
})

test('pedidoParaConfirmar: primero el pedido guardado en el cobro, después el de la pestaña', () => {
  const delCobro = { total: 1 }
  const deLaPestana = { total: 2 }
  assert.equal(pedidoParaConfirmar({ estado: 'aprobado', pedido: delCobro }, deLaPestana), delCobro)
  assert.equal(pedidoParaConfirmar({ estado: 'aprobado' }, deLaPestana), deLaPestana)
  assert.equal(pedidoParaConfirmar({ estado: 'aprobado' }, null), null)
})
