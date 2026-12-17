import { test } from 'node:test'
import assert from 'node:assert/strict'
import funcion, { config } from '../../netlify/functions/mp.mjs'

const GITHUB = 'https://crisballespin15.github.io'

test('función: atiende /api/mp/*', () => {
  assert.equal(config.path, '/api/mp/*')
})

test('función: OPTIONS responde 204 con permisos', async () => {
  const r = await funcion(new Request('https://x.netlify.app/api/mp/preferencia', { method: 'OPTIONS', headers: { Origin: GITHUB } }))
  assert.equal(r.status, 204)
  assert.equal(r.headers.get('access-control-allow-origin'), GITHUB)
  assert.equal(r.headers.get('access-control-allow-methods'), 'GET, POST, OPTIONS')
})

test('función: GET /api/mp/estado sin clave → 200 { listo: false } con permiso', async () => {
  delete process.env.MP_ACCESS_TOKEN
  const r = await funcion(new Request('https://x.netlify.app/api/mp/estado', { headers: { Origin: GITHUB } }))
  assert.equal(r.status, 200)
  assert.deepEqual(await r.json(), { listo: false })
  assert.equal(r.headers.get('access-control-allow-origin'), GITHUB)
})

test('función: otro origen no recibe permiso', async () => {
  const r = await funcion(new Request('https://x.netlify.app/api/mp/estado', { headers: { Origin: 'https://evil.example' } }))
  assert.equal(r.headers.get('access-control-allow-origin'), null)
})
