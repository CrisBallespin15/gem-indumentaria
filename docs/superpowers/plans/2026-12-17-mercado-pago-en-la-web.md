# Mercado Pago (modo prueba) en la página publicada — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** La página de GitHub Pages cobra en modo prueba con Mercado Pago a través de una función de Netlify. En la compu, `npm run dev` sigue cobrando igual.

**Architecture:** La lógica de servidor pasa a `frontend/mp/` y no guarda nada en memoria: la `ref` es el id de la preferencia, y el monto se lee de Mercado Pago. `crearServidorMp({ token, fetch })` atiende las tres rutas y la usan tanto el plugin de Vite como `netlify/functions/mp.mjs`. La función agrega CORS solo para el origen de GitHub Pages y `localhost`. La página toma la dirección del servidor de `VITE_MP_API` al armarse.

**Tech Stack:** Node 24 (`node:test`, `fetch`), Netlify Functions (handler moderno `(req, context) => Response`, `config.path`), Vite 8, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-17-mercado-pago-en-la-web-design.md` (sigue a `…-prueba-local-design.md`)

## Global Constraints

- Una cuenta es de prueba si `GET https://api.mercadopago.com/users/me` devuelve `tags` con `"test_user"` (confirmado con la clave de Cris: `nickname: "TESTUSER…"`, `tags: ["user_product_seller","test_user","normal"]`).
- Si la clave no es de prueba, o falta, o `/users/me` falla: `/estado` → `{ listo: false }`, y `/preferencia` → `503 { error: 'Solo se aceptan claves de prueba' }` sin llamar a `/checkout/preferences`.
- Los únicos orígenes permitidos son `https://crisballespin15.github.io`, `http://localhost:<puerto>` y `http://127.0.0.1:<puerto>`.
- Sin dependencias nuevas. La clave se lee de `MP_ACCESS_TOKEN` (en Vite con `loadEnv`; en Netlify con `Netlify.env.get`, o `process.env` si no hay `Netlify`).
- No se suben a `main` los cambios de efectos sin commitear, ni `tutorial/` ni `.claude/`.
- En los documentos que se suben no van nombres de terceros: se escribe "el cliente (GEM)".

## Review Focus

1. **El servidor de Netlify no está o rechaza el origen** (sitio borrado, otra dirección): el `fetch` falla y la página muestra la simulación. Test: `cabecerasCors` no da permiso a otros orígenes (Task 2).
2. **Alguien carga una clave de producción en Netlify:** `listo: false` y no se arma ningún cobro. Tests en Task 1.
3. **Consulta previa `OPTIONS` del navegador antes del `POST`:** 204 con los permisos. Test en Task 2.
4. **`ref` inventada o vieja** (preferencia que no existe): Mercado Pago responde 404, el servidor 502, y la página sigue esperando sin romperse. Test en Task 1.
5. **Primera consulta lenta en Netlify** (la función arranca en frío): la pantalla dice "Preparando el pago…" hasta que responde. Se verifica a mano en Task 4.

---

### Task 1: Servidor de Mercado Pago sin memoria, que solo acepta claves de prueba

**Files:**
- Move: `frontend/mp-dev/` → `frontend/mp/` (`logica.js`, `logica.test.js`; `plugin.js` → `plugin-vite.js`)
- Create: `frontend/mp/servidor.js`, `frontend/mp/servidor.test.js`
- Modify: `frontend/vite.config.js` (import), `frontend/package.json` (`"test": "node --test mp/*.test.js"`)

**Interfaces:**
- Produces: `crearServidorMp({ token, fetch = globalThis.fetch }) → { atender({ metodo, ruta, query, leerCuerpo }) → Promise<{ status, datos }> }`. `ruta` sin prefijo (`'/estado'`), `query` es un `URLSearchParams` y `leerCuerpo` es `async () => object`.
  - `GET /estado` → `200 { listo }`.
  - `POST /preferencia` → `200 { ref: <id de preferencia>, url }` | `400` (pedido inválido) | `503` (sin clave o clave que no es de prueba) | `502` (Mercado Pago falló).
  - `GET /pago?ref=` → `200 { estado, pagoId? }` | `400` sin `ref` | `502`.
  - Cualquier otra ruta → `404`. Las respuestas de error son `{ error: string }` y nunca incluyen la clave.
- `mercadoPagoDev(token)` (Vite) pasa a ser un adaptador fino sobre `crearServidorMp`.

- [ ] **Step 1: Mover los archivos y ajustar import y script.** Run: `npm --prefix frontend test` → Expected: PASS 10/10 (los tests de siempre).
- [ ] **Step 2: Escribir los tests que fallan en `servidor.test.js`.** Usan un `fetch` falso que responde según la URL y anota las llamadas:

```js
// usuarioPrueba = { tags: ['test_user'] }, usuarioReal = { tags: ['normal'] }
test('estado: listo con clave de prueba')                 // atender GET /estado → { status: 200, datos: { listo: true } }
test('estado: no listo con clave de cuenta real')          // → { listo: false }
test('estado: no listo sin clave ni si /users/me falla')   // token undefined → false; /users/me 401 → false
test('preferencia: con clave real responde 503 y no crea nada')
  // status 503, datos.error === 'Solo se aceptan claves de prueba', ninguna llamada a /checkout/preferences
test('preferencia: devuelve el id de la preferencia como ref')
  // MP responde { id: 'PREF-1', init_point: 'https://mp/redirect' } → datos { ref: 'PREF-1', url: 'https://mp/redirect' }
  // el body enviado tiene external_reference string no vacío y unit_price === total
test('pago: lee la preferencia y busca por su external_reference')
  // GET /checkout/preferences/PREF-1 → { external_reference: 'EXT-1', items: [{ unit_price: 30000 }] }
  // GET /v1/payments/search?external_reference=EXT-1… → { results: [{ id: 7, status: 'approved', transaction_amount: 30000 }] }
  // → { status: 200, datos: { estado: 'aprobado', pagoId: 7 } }
test('pago: sin ref es 400; preferencia inexistente es 502')
test('ruta desconocida es 404')
```

- [ ] **Step 3: Verlos fallar.** Run: `npm --prefix frontend test` → Expected: FAIL (`servidor.js` no existe).
- [ ] **Step 4: Implementar `servidor.js`** usando `armarPreferencia`, `elegirLink` y `estadoDelPago` de `logica.js`. `esPrueba` se calcula una sola vez por instancia (se guarda la promesa), y si `/users/me` falla devuelve `false`. `external_reference = randomUUID()`. Reescribir `plugin-vite.js` como adaptador: método, `pathname` sin `/api/mp`, `searchParams` y lectura del cuerpo JSON.
- [ ] **Step 5: Verlos pasar.** Run: `npm --prefix frontend test` → Expected: PASS (10 + 8).
- [ ] **Step 6: En la compu.** Con el `npm run dev` de Cris (5173): `fetch('/api/mp/estado')` → `{ listo: true }`; `POST /api/mp/preferencia` → `{ ref, url }` con `url` en `https://www.mercadopago.com.ar/checkout/v1/redirect`; `GET /api/mp/pago?ref=<ref>` → `{ estado: 'nada' }`.

---

### Task 2: Función de Netlify con CORS

**Files:**
- Create: `netlify/functions/mp.mjs`, `netlify/publico/index.html`, `netlify.toml` (raíz del repo)
- Modify: `frontend/mp/logica.js` (agregar `cabecerasCors`), `frontend/mp/logica.test.js`
- Test: `frontend/mp/funcion-netlify.test.js` (fuera de `netlify/functions/` para que Netlify no lo tome como función)

**Interfaces:**
- Consumes: `crearServidorMp` (Task 1).
- Produces:
  - `cabecerasCors(origen: string|null) → object`: si el origen está permitido, `{ 'Access-Control-Allow-Origin': origen, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' }`; si no, `{ Vary: 'Origin' }`.
  - `netlify/functions/mp.mjs`: `export default async (req) => Response` y `export const config = { path: '/api/mp/*' }`. La instancia de `crearServidorMp` se crea en la primera llamada y se reusa.

- [ ] **Step 1: Tests que fallan.**

```js
test('cabecerasCors: permite GitHub Pages y localhost con cualquier puerto')
  // 'https://crisballespin15.github.io', 'http://localhost:5173', 'http://127.0.0.1:4173' → ACAO === origen
test('cabecerasCors: no permite otros orígenes')
  // 'https://evil.example', 'https://crisballespin15.github.io.evil.com', null → sin ACAO
test('función: OPTIONS responde 204 con permisos')  // new Request('https://x.netlify.app/api/mp/preferencia', { method: 'OPTIONS', headers: { Origin: 'https://crisballespin15.github.io' } })
test('función: GET /api/mp/estado sin clave → 200 { listo: false } con ACAO')
```

- [ ] **Step 2: Verlos fallar.** Run: `npm --prefix frontend test` → Expected: FAIL.
- [ ] **Step 3: Implementar** `cabecerasCors` (comparación exacta del origen de GitHub; `localhost` y `127.0.0.1` con `^http://(localhost|127\.0\.0\.1)(:\d+)?$`) y `mp.mjs`. `netlify.toml`: `[build] publish = "netlify/publico"` (sin comando de build) y `[functions] directory = "netlify/functions"`. `index.html`: una línea que explica que es el servidor de pagos de prueba y enlaza a la tienda.
- [ ] **Step 4: Verlos pasar.** Run: `npm --prefix frontend test` → Expected: PASS.

---

### Task 3: La página usa la dirección del servidor

**Files:**
- Create: `frontend/src/mpApi.js`
- Modify: `frontend/src/pages/PagoSimulado.jsx`, `frontend/src/pages/PagoMercadoPago.jsx`, `frontend/.env.example` (nota sobre `VITE_MP_API`)

**Interfaces:**
- Produces: `export const MP_API = (import.meta.env.VITE_MP_API || '').replace(/\/$/, '') + '/api/mp'`. Las tres llamadas usan `` `${MP_API}/estado` ``, etc.

- [ ] **Step 1: Cambiar las tres URLs.** Run: `npm --prefix frontend run lint` → Expected: sin avisos en estos archivos.
- [ ] **Step 2: Verificar el armado con y sin variable.** Run: `VITE_MP_API=https://ejemplo.netlify.app npm --prefix frontend run build && grep -l "ejemplo.netlify.app/api/mp" frontend/dist/assets/*.js` → Expected: una coincidencia. Sin la variable: `grep -c "netlify.app" …` → 0.
- [ ] **Step 3: La compu sigue igual.** En 5173, ir a pagar → aparece "Pagar con Mercado Pago".

---

### Task 4: Publicar (Cris + Claude)

- [ ] **Step 1: Commit solo de lo de Mercado Pago** en la rama actual: `frontend/mp/`, `frontend/src/mpApi.js`, `PagoSimulado.jsx`, `PagoMercadoPago.jsx`, `vite.config.js`, `package.json`, `.env.example`, `netlify.toml`, `netlify/` y `docs/superpowers/`. Antes, `git diff --cached --stat` para confirmar que no entra ningún archivo de efectos. Después, `git push origin HEAD:main` (fast-forward) y actualizar `main` local.
- [ ] **Step 2: Verificar GitHub Pages.** El workflow termina bien (`gh run list --limit 1`), y la página publicada sigue mostrando la simulación (todavía no tiene `VITE_MP_API`).
- [ ] **Step 3: Cris crea el sitio en Netlify** desde el repo (rama `main`), carga `MP_ACCESS_TOKEN` (scope Functions) y pasa la dirección.
- [ ] **Step 4: Verificar Netlify.** `curl -s https://<sitio>/api/mp/estado -H "Origin: https://crisballespin15.github.io" -i` → Expected: `200`, `{"listo":true}` y `access-control-allow-origin: https://crisballespin15.github.io`.
- [ ] **Step 5: Agregar `VITE_MP_API: https://<sitio>` al paso `npm run build` del workflow**, hacer commit y push a `main`. Esperar el workflow.
- [ ] **Step 6: Verificar la página publicada.** Abrir `https://crisballespin15.github.io/gem-indumentaria/`, poner datos de checkout de prueba e ir a `#/pago` → aparece "Pagar con Mercado Pago".
- [ ] **Step 7: Cris paga desde el celular** (comprador de prueba, APRO) y el pedido se confirma solo.
