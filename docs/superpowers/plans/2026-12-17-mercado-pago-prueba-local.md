# Pago con Mercado Pago en modo prueba (local) — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Con `npm run dev` y un Access Token de prueba en `frontend/.env.local`, el paso `/pago` cobra con Checkout Pro de Mercado Pago en otra pestaña y confirma el pedido cuando el pago se aprueba. Sin clave, sigue la simulación de hoy.

**Architecture:** Un plugin de Vite que solo corre en `serve` (`frontend/mp-dev/plugin.js`) expone `/api/mp/*` y habla con la API de Mercado Pago con `fetch`. La lógica pura (armar la preferencia, elegir el link, leer el estado del pago) vive en `frontend/mp-dev/logica.js` y se prueba con `node --test`. La pantalla `/pago` consulta `/api/mp/estado`: si está listo, muestra `PagoMercadoPago`; si no, la simulación.

**Tech Stack:** React 19 + Vite 8 + react-router 7 (HashRouter), Node 24 (`fetch`, `node:test`, `crypto.randomUUID`). Sin dependencias nuevas.

**Spec:** `docs/superpowers/specs/2026-12-17-mercado-pago-prueba-local-design.md`

## Global Constraints

- La clave se lee solo de `MP_ACCESS_TOKEN` en `frontend/.env.local`, con `loadEnv(mode, process.cwd(), 'MP_')`. Nunca lleva el prefijo `VITE_`.
- La clave no aparece en ninguna respuesta de `/api/mp/*`, en ningún log ni en `dist/`.
- El plugin usa `apply: 'serve'`: `npm run build` y GitHub Pages no lo incluyen.
- No se usan `back_urls` ni `auto_return`, porque Mercado Pago rechaza `localhost`.
- Sin dependencias nuevas en `package.json`; solo se suma el script `"test"`.
- Los textos que ve el cliente van en castellano rioplatense y tono simple, como el resto del sitio (voseo).
- No se hace commit salvo que Cris lo pida. La rama actual tiene cambios ajenos sin commitear.

## Review Focus

1. **El pago se aprueba, pero por otro monto** (pedido viejo, precios tocados): no se confirma el pedido y se avisa. Test: `estadoDelPago` → `'revisar'` (Task 1).
2. **Primero rechazado y después aprobado en la misma preferencia** (el cliente reintenta en la misma pestaña): cuenta como aprobado. Test en Task 1.
3. **El cliente cierra la pestaña de Mercado Pago sin pagar**: la pantalla sigue esperando, pero "Volver al carrito" está siempre a mano. Se verifica a mano en Task 3.
4. **Clave inválida o vencida** (Mercado Pago responde 401): la pantalla muestra "No se pudo abrir Mercado Pago" sin exponer la clave y deja volver al carrito. Se verifica en Task 3 con `MP_ACCESS_TOKEN=TEST-clave-invalida` (un valor falso).
5. **Se agotó una prenda mientras se pagaba**: el pago está hecho, así que se muestra el número de pago de Mercado Pago y se pide avisar al local. No se pierde el dato. Se verifica a mano en Task 3.

---

### Task 1: Lógica pura de Mercado Pago

**Files:**
- Create: `frontend/mp-dev/logica.js`
- Test: `frontend/mp-dev/logica.test.js`
- Modify: `frontend/package.json` (script `"test": "node --test mp-dev/"`)

**Interfaces:**
- Produces:
  - `armarPreferencia(pedido, ref) → object`: arma el cuerpo de `POST https://api.mercadopago.com/checkout/preferences`. `pedido` = `{ items: [{ nombre, colegio, talle, cant, precio }], envio, descuento, total, medioPago: 'mp_dinero'|'tarjeta', cuotas }`. Lanza `Error('Pedido inválido')` si `items` está vacío o `total` no es un número mayor que 0.
  - `elegirLink(preferencia, token) → string`: devuelve `preferencia.sandbox_init_point` si `token` empieza con `'TEST-'`, y si no `preferencia.init_point`.
  - `estadoDelPago(busqueda, montoEsperado) → { estado: 'aprobado'|'pendiente'|'rechazado'|'revisar'|'nada', pagoId?: number }`: `busqueda` es la respuesta de `GET /v1/payments/search` (`{ results: [{ id, status, transaction_amount }] }`).

- [ ] **Step 1: Escribir los tests que fallan** (`node:test` + `node:assert/strict`)

```js
const pedido = { items: [{ nombre: 'Chomba', colegio: 'San José', talle: '10', cant: 2, precio: 15000 }], envio: 3000, descuento: 3000, total: 30000, medioPago: 'mp_dinero', cuotas: 1 }

test('armarPreferencia: un renglón por el total, en pesos, con la referencia', () => {
  const p = armarPreferencia(pedido, 'ref-1')
  assert.equal(p.items.length, 1)
  assert.deepEqual({ title: p.items[0].title, quantity: p.items[0].quantity, unit_price: p.items[0].unit_price, currency_id: p.items[0].currency_id },
    { title: 'Pedido GEM Indumentaria', quantity: 1, unit_price: 30000, currency_id: 'ARS' })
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
  const r = estadoDelPago({ results: [{ id: 1, status: 'rejected', transaction_amount: 30000 }, { id: 2, status: 'approved', transaction_amount: 30000 }] }, 30000)
  assert.deepEqual(r, { estado: 'aprobado', pagoId: 2 })
})
test('estadoDelPago: in_process/pending es pendiente; rejected/cancelled es rechazado', () => {
  assert.equal(estadoDelPago({ results: [{ id: 1, status: 'in_process', transaction_amount: 30000 }] }, 30000).estado, 'pendiente')
  assert.equal(estadoDelPago({ results: [{ id: 1, status: 'cancelled', transaction_amount: 30000 }] }, 30000).estado, 'rechazado')
})
```

- [ ] **Step 2: Correr y ver que fallan**

Run: `cd frontend && npm test`
Expected: FAIL (`Cannot find module './logica.js'` o funciones sin definir).

- [ ] **Step 3: Implementar `logica.js`**

- `armarPreferencia`: `items[0]` también lleva `description` con las prendas (`"2× Chomba (San José, T10)"` unidas con `", "`), cortada a 250 caracteres, y `id: 'pedido-gem'`. Agrega `statement_descriptor: 'GEM INDUMENTARIA'`. Con `'mp_dinero'`: `payment_methods = { excluded_payment_types: [credit_card, debit_card, prepaid_card, ticket, digital_currency, crypto_transfer] como {id}, installments: 1 }`; con `'tarjeta'`: `{ installments: 6 }`.
- `estadoDelPago`: prioridad aprobado > pendiente > rechazado. Pendiente = `pending`, `in_process`, `authorized`, `in_mediation`. Rechazado = `rejected`, `cancelled`, `refunded`, `charged_back`. Si hay un `approved` cuyo monto difiere de `montoEsperado` en más de 0.5 → `{ estado: 'revisar', pagoId }`.

- [ ] **Step 4: Correr y ver que pasan**

Run: `cd frontend && npm test`
Expected: PASS, 10 tests.

---

### Task 2: Plugin de Vite con `/api/mp/*`

**Files:**
- Create: `frontend/mp-dev/plugin.js`
- Create: `frontend/.env.example`
- Modify: `frontend/vite.config.js`

**Interfaces:**
- Consumes: `armarPreferencia`, `elegirLink`, `estadoDelPago` (Task 1).
- Produces: `mercadoPagoDev(token: string|undefined) → import('vite').Plugin` (export default), con estas rutas (todas JSON):
  - `GET /api/mp/estado` → `200 { listo: boolean }` (`listo` = hay token).
  - `POST /api/mp/preferencia`, con body = el `datos` de `sessionStorage['gem-checkout']` → `200 { ref, url }`. Errores: `400 { error }` si el pedido es inválido, `503 { error: 'Falta la clave' }` sin token, `502 { error: 'Mercado Pago respondió <status>' }` si Mercado Pago falla.
  - `GET /api/mp/pago?ref=<ref>` → `200 { estado, pagoId? }`. `404 { error }` si la `ref` no la creó este servidor.

- [ ] **Step 1: Implementar `plugin.js`**

`{ name: 'mercado-pago-dev', apply: 'serve', configureServer(server) { server.middlewares.use('/api/mp', handler) } }`. `ref = crypto.randomUUID()`. Guarda `Map<ref, total>` en memoria. El body se lee juntando los chunks de `req` y haciendo `JSON.parse`. Llamadas: `POST https://api.mercadopago.com/checkout/preferences` y `GET https://api.mercadopago.com/v1/payments/search?external_reference=<ref>&sort=date_created&criteria=desc`, con `Authorization: Bearer <token>`. Ninguna respuesta ni `console.log` incluye el token. Ante un error de Mercado Pago se loguea solo el status y el `message` del cuerpo.

- [ ] **Step 2: Enganchar en `vite.config.js`**

`defineConfig(({ mode }) => { const env = loadEnv(mode, process.cwd(), 'MP_'); return { plugins: [react(), mercadoPagoDev(env.MP_ACCESS_TOKEN)], base: './' } })`.

- [ ] **Step 3: `.env.example`**

Una línea `MP_ACCESS_TOKEN=`, más comentarios con los pasos: Mercado Pago Developers → Tus integraciones → crear aplicación (Checkout Pro) → Credenciales de prueba → copiar el Access Token → crear `frontend/.env.local` con `MP_ACCESS_TOKEN=<token>` → reiniciar `npm run dev`. Aclarar: no subirlo nunca ni pegarlo en ningún chat.

- [ ] **Step 4: Verificar sin clave**

Run: `npm run dev` (vía preview), y en la página `await fetch('/api/mp/estado').then(r => r.json())`.
Expected: `{ listo: false }` (o `true` si Cris ya cargó la clave). `POST /api/mp/preferencia` sin clave → 503.

- [ ] **Step 5: Verificar que no se publica**

Run: `cd frontend && npm run build && grep -rl "api.mercadopago.com\|MP_ACCESS_TOKEN" dist/`
Expected: sin coincidencias.

---

### Task 3: Pantalla de pago con Mercado Pago

**Files:**
- Create: `frontend/src/pages/PagoMercadoPago.jsx`
- Modify: `frontend/src/pages/PagoSimulado.jsx`

**Interfaces:**
- Consumes: rutas de Task 2; `useStore().confirmarPedido(datos) → pedido | { error: 'stock' }`; `pesos`, `MEDIOS` de `../store`.
- Produces: `PagoMercadoPago({ datos })` (export default). El pedido confirmado lleva `pagoMp: <pagoId>`.

- [ ] **Step 1: `PagoSimulado.jsx` decide el modo**

Al montar: `fetch('/api/mp/estado')`. Mientras responde, muestra "Preparando el pago…". Si responde OK con `listo: true` → `<PagoMercadoPago datos={datos} />`. Cualquier error, respuesta no-JSON o `listo: false` → la simulación de hoy, sin cambios.

- [ ] **Step 2: `PagoMercadoPago.jsx`**

- Al montar, `POST /api/mp/preferencia` con `datos`, y guarda `{ ref, url }` (con el patrón `ignore` del efecto: StrictMode puede crear dos preferencias, y vale la última).
- Muestra el total, `MEDIOS[datos.medioPago]` y el link `<a className="btn btn--rojo" href={url} target="_blank" rel="noopener">Pagar con Mercado Pago</a>`. Al tocarlo, pasa a "Esperando el pago… Cuando termines en la otra pestaña, esta pantalla se actualiza sola."
- Mientras espera, consulta `GET /api/mp/pago?ref=` cada 3000 ms. Con `aprobado`: deja de consultar (marca un ref para no confirmar dos veces) y llama a `confirmarPedido({ ...datos, pagoMp: pagoId })`. Si sale OK → `sessionStorage.removeItem('gem-checkout')` → `nav('/pedido/' + numero, { replace: true })`. Con `{ error: 'stock' }` → "Se acreditó tu pago (n° {pagoId}), pero mientras pagabas se agotó alguna prenda. Escribinos por WhatsApp y lo resolvemos."
- Con `rechazado`: "El pago fue rechazado. Podés intentar de nuevo en la pestaña de Mercado Pago." y sigue consultando.
- Con `revisar`: deja de consultar y muestra "El pago (n° {pagoId}) no coincide con el total del pedido. Revisalo en Mercado Pago."
- Si falla la creación: "No se pudo abrir Mercado Pago. Probá de nuevo en un rato."
- "Volver al carrito" (`btn btn--borde`) está siempre visible.
- Usa las clases existentes (`contenedor seccion pasarela`, `caja`, `nota`, `nota--alerta`, `pasarela__botones`); la etiqueta de arriba dice "Mercado Pago · modo prueba".

- [ ] **Step 3: Lint**

Run: `cd frontend && npm run lint`
Expected: sin errores nuevos.

- [ ] **Step 4: Verificar la simulación (sin clave)**

En el preview: agregar una prenda → carrito → completar los datos → "Ir a pagar" → aparece "Simular pago aprobado" → aprobar → `/pedido/<n>`.

- [ ] **Step 5: Verificar el error con una clave falsa**

Reiniciar el dev server con la variable de entorno `MP_ACCESS_TOKEN=TEST-clave-invalida`. Ir a pagar → aparece "No se pudo abrir Mercado Pago…" y "Volver al carrito". En la terminal del server, el log no muestra la clave.

- [ ] **Step 6: Con la clave real de prueba (la carga Cris)**

Cris crea `frontend/.env.local`. Se reinicia el server, y en `/pago` aparece "Pagar con Mercado Pago" con el link a `mercadopago.com.ar`. Cris paga en la otra pestaña con el comprador de prueba y la tarjeta Visa 4509 9535 6623 3704, CVV 123, vencimiento 11/30, titular APRO, DNI 12345678. La tienda pasa sola a `/pedido/<n>`. Con titular OTHE, la pantalla muestra el rechazo.
