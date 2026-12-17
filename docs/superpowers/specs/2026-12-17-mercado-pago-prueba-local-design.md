# Pago con Mercado Pago en modo prueba, en la compu de desarrollo

Fecha: 2026-12-17 · Tamaño: cambio chico

## Para qué

Cris quiere conectar su cuenta de Mercado Pago para ver cómo es un pago de verdad, en lugar del botón "Simular pago aprobado". Por ahora es solo para verlo en su compu, con plata de prueba. La página publicada en GitHub Pages sigue igual.

## Objetivos

- Con `npm run dev` y el Access Token de prueba cargado, el paso de pago abre el checkout de Mercado Pago, se paga con la cuenta y la tarjeta de prueba, y el pedido queda confirmado con número y código, como hoy.
- Se respeta el medio que eligió el cliente: con "Mercado Pago con descuento" solo se ofrece dinero en cuenta; con "Tarjeta" se ofrecen tarjetas y cuotas.
- Si no hay servidor o no hay clave (la página publicada, o una compu sin `.env.local`), la simulación de hoy sigue funcionando igual.

## Fuera de alcance

- Cobrar de verdad o tener Mercado Pago andando en la página publicada.
- Avisos de Mercado Pago al servidor (webhooks), devoluciones y facturación con ARCA.
- Que el servidor calcule los precios por su cuenta: en esta prueba los precios salen del navegador. El backend final sí tiene que calcularlos él mismo.

## Lo que no puede pasar

- Que el Access Token termine dentro de la página, en el repositorio o en el chat.
- Que se rompa la demo publicada.

## Restricciones

- Mercado Pago no permite volver a `localhost` ni `127.0.0.1` después de pagar (`back_urls`): da error al final del pago. Por eso no se usa la vuelta automática.
- El sitio no tiene backend: todo vive en el navegador (`localStorage`). El pedido se crea con `confirmarPedido` del store, como hoy.

## Formas consideradas

1. **Dentro del servidor de desarrollo de Vite (la elegida).** Un archivo chico se engancha a `npm run dev`. No suma dependencias ni procesos, y no afecta lo que se publica. Su único límite es que solo existe mientras se desarrolla. Para cobrar de verdad hay que pasarlo a un servidor propio, y la lógica se reusa.
2. **Servidor aparte en `backend/` (Express).** Sería el comienzo del backend pendiente, pero obliga a levantar dos programas, sumar dependencias y decidir ya cosas del backend final que hoy no hacen falta.
3. **Túnel (ngrok o similar) para poder usar la vuelta automática.** Descartado: obliga a instalar un programa externo y abrir otra cuenta, solo para ganar el regreso automático.

Cris eligió la 1.

## Cómo funciona

**La clave.** Va en `frontend/.env.local` como `MP_ACCESS_TOKEN=...`. Ese archivo ya está ignorado por git (`*.local`). Como no empieza con `VITE_`, Vite nunca la mete en la página. Se suma `frontend/.env.example` con el nombre de la variable vacío y los pasos para conseguirla.

**El servidor (`frontend/mp-dev.js`, plugin de Vite solo para `serve`).** Habla con la API de Mercado Pago con `fetch`, sin SDK. Expone:

- `GET /api/mp/estado`: dice si hay clave cargada (`{ listo: true|false }`). Nunca devuelve la clave.
- `POST /api/mp/preferencia`: recibe el pedido (prendas, envío, descuento, total, medio de pago, cuotas) y una referencia única, crea la preferencia (`POST /checkout/preferences`) con `external_reference` igual a esa referencia, y devuelve el link del checkout. Recuerda en memoria cuánto se tiene que cobrar por esa referencia.
- `GET /api/mp/pago?ref=...`: busca el pago por `external_reference` (`GET /v1/payments/search`) y responde aprobado, pendiente, rechazado o nada todavía. Solo da por aprobado si el estado es `approved` y el monto coincide con lo que se pidió.

**La pantalla de pago (`PagoSimulado.jsx`).** Al abrir, consulta `/api/mp/estado`:

- Si responde que está listo: crea la preferencia enseguida y muestra el botón "Pagar con Mercado Pago" como link a otra pestaña. Así el navegador no lo bloquea como ventana emergente. Después de tocarlo, la pantalla muestra "Esperando el pago…" y consulta `/api/mp/pago` cada 3 segundos. Si se aprueba, llama a `confirmarPedido` (guardando el número de pago de Mercado Pago en el pedido) y va a `/pedido/:numero`. Si se rechaza, lo dice y deja volver a intentar.
- Si falla, o responde que no está listo: la simulación de hoy, sin cambios.

## Lo que queda para quien lo construya

- Confirmar en la documentación de Mercado Pago, con las credenciales de prueba actuales (prefijo `APP_USR`), si se abre `init_point` o `sandbox_init_point`.
- La forma exacta de excluir tarjetas para "dinero en cuenta" (`payment_methods.excluded_payment_types`) y el máximo de cuotas para "Tarjeta".
- Cómo se ve el pedido en Mercado Pago: un solo renglón "Pedido GEM Indumentaria" por el total (es lo más simple, porque Mercado Pago no acepta renglones negativos para el descuento) o un renglón por prenda.
- Qué decirle al cliente si el pago se aprueba pero mientras tanto se agotó una prenda. En la prueba alcanza con mostrar el aviso y el número de pago.

## Cómo se prueba

El pago en la pestaña de Mercado Pago lo hace Cris: hay que iniciar sesión con la cuenta comprador de prueba, y eso no lo puede hacer Claude. Claude prueba lo demás: que la clave no aparece en lo que se publica (`npm run build` y buscar en `dist/`), que sin clave la simulación sigue andando, que se crea la preferencia y que la pantalla espera y confirma el pedido.
