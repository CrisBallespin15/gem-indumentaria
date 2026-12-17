import { test } from 'node:test'
import assert from 'node:assert/strict'
import { preferenciaDeLaVuelta } from '../src/vueltaMp.js'

test('preferenciaDeLaVuelta: toma el preference_id que agrega Mercado Pago', () => {
  assert.equal(preferenciaDeLaVuelta('?collection_id=1&collection_status=approved&status=approved&preference_id=123-abc&site_id=MLA'), '123-abc')
})

test('preferenciaDeLaVuelta: sin preference_id es null', () => {
  assert.equal(preferenciaDeLaVuelta(''), null)
  assert.equal(preferenciaDeLaVuelta('?x=1'), null)
  assert.equal(preferenciaDeLaVuelta('?preference_id='), null)
})
