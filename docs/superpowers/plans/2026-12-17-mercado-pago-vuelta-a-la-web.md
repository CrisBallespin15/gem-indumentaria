# Volver a la tienda después de pagar — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** En la página publicada, Mercado Pago se abre en la misma pestaña y vuelve sola a la tienda, que confirma el pedido después de verificar el pago con el servidor.

**Architecture:** El servidor agrega `back_urls`/`auto_return` solo cuando el `Origin` es el de la tienda, y avisa con `vuelve`. La página guarda `{ ref, url }` antes de salir. Al volver, `main.jsx` lee `preference_id` y lleva a `#/pago`, donde `PagoMercadoPago` retoma el pago.

**Tech Stack:** igual que el plan anterior. Sin dependencias nuevas.

**Spec:** `docs/superpowers/specs/2026-12-17-mercado-pago-vuelta-a-la-web-design.md`

## Global Constraints

- `URL_TIENDA = 'https://crisballespin15.github.io/gem-indumentaria/'`, sin query ni `#`, para que Mercado Pago agregue sus parámetros con `?`.
- Solo el origen exacto `https://crisballespin15.github.io` recibe vuelta. `localhost`, otros orígenes o la falta de origen → sin `back_urls` ni `auto_return`.
- Claves de `sessionStorage`: `gem-mp-pago` (JSON `{ ref, url }`) y `gem-mp-volvio` (el `preference_id`).

## Review Focus

1. **Vuelve, pero el pago fue rechazado** (con "Volver al sitio" desde un rechazo): la pantalla dice que se rechazó y deja volver a Mercado Pago con el mismo link. Se verifica leyendo el código y con el estado `rechazado` que ya está probado.
2. **Vuelve en un navegador o pestaña sin el pedido** (por ejemplo, la compra se hizo fuera de incógnito y la vuelta cae en incógnito): no hay `gem-checkout`, así que lleva al carrito como hoy. Queda anotado como detalle.
3. **`preference_id` que no coincide con la `ref` guardada:** no se retoma nada viejo y se crea un pago nuevo como siempre.
4. **Recargar la página al volver:** la dirección ya quedó limpia y `gem-mp-volvio` sigue guardado, así que retoma igual.
5. **Una compra nueva después de un pago confirmado:** las claves ya se borraron y no se retoma el pago anterior.

---

### Task 1: Servidor — vuelta solo hacia la tienda

**Files:** Modify `frontend/mp/logica.js`, `frontend/mp/servidor.js`, `frontend/mp/plugin-vite.js`, `netlify/functions/mp.mjs`. Tests: `frontend/mp/logica.test.js`, `frontend/mp/servidor.test.js`.

**Interfaces:**
- `vueltaPara(origen) → string|undefined`.
- `armarPreferencia(pedido, ref, { vuelta } = {})`: con `vuelta` agrega `back_urls: { success: vuelta, failure: vuelta, pending: vuelta }` y `auto_return: 'approved'`.
- `atender({ metodo, ruta, query, leerCuerpo, origen })`. `/preferencia` → `{ ref, url, vuelve: boolean }`.

- [ ] **Step 1: Tests que fallan.**
  - `vueltaPara`: tienda → `URL_TIENDA`; `'http://localhost:5173'`, `'https://evil.example'` y `null` → `undefined`.
  - `armarPreferencia` con `{ vuelta: URL_TIENDA }` → `back_urls.success === URL_TIENDA` y `auto_return === 'approved'`.
  - Servidor: `origen` tienda → el body enviado tiene `back_urls`/`auto_return`, y `datos.vuelve === true`. Sin origen → body sin `back_urls`, y `vuelve === false`. Actualizar el test existente de `ref` para que espere también `vuelve: false`.
- [ ] **Step 2:** `npm --prefix frontend test` → FAIL.
- [ ] **Step 3: Implementar.** Los adaptadores pasan `origen`: Vite usa `req.headers.origin` y Netlify usa `req.headers.get('origin')`.
- [ ] **Step 4:** `npm --prefix frontend test` → PASS.

### Task 2: Página — misma pestaña y retomar al volver

**Files:** Create `frontend/src/vueltaMp.js`. Test `frontend/mp/vuelta.test.js`. Modify `frontend/src/main.jsx`, `frontend/src/pages/PagoMercadoPago.jsx`.

**Interfaces:**
- `preferenciaDeLaVuelta(search: string) → string|null`: devuelve el `preference_id` de un `location.search`, o `null`.

- [ ] **Step 1: Test que falla.** `'?collection_id=1&status=approved&preference_id=123-abc'` → `'123-abc'`; `''` y `'?x=1'` → `null`.
- [ ] **Step 2:** FAIL → implementar → PASS.
- [ ] **Step 3: `main.jsx`, antes de `createRoot`.** Si hay `preference_id`: `sessionStorage.setItem('gem-mp-volvio', id)` y `history.replaceState(null, '', location.pathname + '#/pago')`.
- [ ] **Step 4: `PagoMercadoPago`.**
  - Estado inicial: si `gem-mp-volvio` coincide con la `ref` de `gem-mp-pago`, arranca con `link = guardado` y `fase = 'esperando'`, y no crea preferencia.
  - Si `vuelve` es true, guarda `{ ref, url }` al crear la preferencia y el `<a>` va sin `target`.
  - Textos en modo misma pestaña: listo → "Vas a pagar en Mercado Pago y vas a volver acá solo."; esperando → "Confirmando tu pago…"; botón al reintentar → "Volver a Mercado Pago".
  - Al confirmar y al tocar "Volver al carrito" se borran `gem-mp-pago` y `gem-mp-volvio`.
- [ ] **Step 5:** `npm --prefix frontend run lint`, sin avisos nuevos. En la compu (5173), `/pago` sigue abriendo otra pestaña (`target="_blank"`).

### Task 3: Subir y verificar

- [ ] Commit solo de estos archivos y del diseño y el plan → `git push origin HEAD:main`. Esperar el workflow de GitHub Pages y el deploy de Netlify.
- [ ] `curl -X POST https://gentle-treacle-35c35c.netlify.app/api/mp/preferencia -H "Origin: https://crisballespin15.github.io" …` → `vuelve: true`. Leer la preferencia en Mercado Pago (`GET /checkout/preferences/{id}`) → `back_urls.success === URL_TIENDA` y `auto_return === 'approved'`.
- [ ] Página publicada, `/pago`: el link "Pagar con Mercado Pago" no tiene `target`, y `sessionStorage['gem-mp-pago']` tiene la `ref`.
- [ ] Simular la vuelta: abrir `URL_TIENDA + '?preference_id=<ref>&status=null'` en esa pestaña → lleva a `#/pago`, muestra "Confirmando tu pago…" y no crea otra preferencia.
- [ ] Cris paga desde el cel (tienda en incógnito) y vuelve solo al pedido confirmado.
