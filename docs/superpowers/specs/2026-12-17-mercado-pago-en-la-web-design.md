# Mercado Pago en modo prueba en la página publicada

Fecha: 2026-12-17 · Sigue a `2026-12-17-mercado-pago-prueba-local-design.md` · Tamaño: proyecto chico

## Para qué

El pago de prueba con Mercado Pago ya funciona en la compu de Cris con `npm run dev`. Ahora Cris quiere abrirlo desde el celular con el link publicado y después mostrárselo al cliente (GEM). Sigue siendo modo prueba: no se mueve plata real.

## Objetivos

- En la página de GitHub Pages (`https://crisballespin15.github.io/gem-indumentaria/`), el paso de pago abre Mercado Pago, se paga con el comprador y la tarjeta de prueba, y el pedido se confirma solo, igual que en la compu.
- La dirección de la página no cambia (Cris eligió esto).
- En la compu, `npm run dev` sigue funcionando como ahora.

## Fuera de alcance

- Cobrar de verdad. Para eso hace falta el backend final, que calcula los precios por su cuenta, guarda los pedidos y recibe los avisos de Mercado Pago.
- Mostrar en la página el usuario y la contraseña del comprador de prueba. El cliente (GEM) prueba en el cel de Cris, o Cris le pasa esos datos aparte.
- Cambiar el cartel de arriba que dice "pagos simulados".

## Lo que no puede pasar

- Que el servidor publicado funcione con una clave de producción. Los precios salen del navegador, así que alguien podría pagar menos de lo que vale el pedido. El servidor tiene que negarse si la clave no es de una cuenta de prueba.
- Que la clave termine en el repositorio, en la página o en el chat.
- Que la página publicada quede rota si el servidor no está: en ese caso tiene que volver a la simulación.

## Formas consideradas

1. **La página sigue en GitHub Pages y solo el servidor va a Netlify (la elegida).** La dirección no cambia. A cambio, la página tiene que saber la dirección del servidor y el servidor tiene que aceptar pedidos de otro sitio (CORS).
2. **Todo a Netlify.** Es más simple, porque está todo en un solo lugar y sin CORS, pero cambia la dirección. Cris prefirió mantenerla.
3. **Vercel o Cloudflare en lugar de Netlify.** Harían lo mismo. Se eligió Netlify porque ya hay herramientas preparadas para trabajar con él.

## Cómo funciona

**El servidor en Netlify.** Es un sitio de Netlify conectado al mismo repositorio de GitHub, que no publica la tienda sino una única función con las rutas `/api/mp/estado`, `/api/mp/preferencia` y `/api/mp/pago`, iguales a las de hoy. La clave va en las variables de entorno del sitio de Netlify (`MP_ACCESS_TOKEN`): la carga Cris en el panel de Netlify. Se vuelve a publicar solo con cada push a `main`.

**Sin memoria entre consultas.** En Netlify cada consulta puede caer en una copia distinta del servidor, así que no se puede recordar el monto como hace hoy el `Map`. La referencia que recibe la página pasa a ser el id de la preferencia de Mercado Pago. Para consultar el pago, el servidor pide la preferencia (`GET /checkout/preferences/{id}`), toma de ahí el monto y la `external_reference`, y busca el pago como hoy. El servidor de `npm run dev` pasa a hacer lo mismo, así que hay una sola lógica para los dos.

**Solo claves de prueba.** Antes de crear una preferencia, el servidor le pregunta a Mercado Pago de quién es la clave (`GET /users/me`). Si no es una cuenta de prueba, responde que no está listo y no arma el cobro. El resultado se puede guardar mientras dure esa copia del servidor.

**Permisos entre sitios (CORS).** El servidor solo acepta pedidos del navegador que vengan de `https://crisballespin15.github.io` y de la compu (`http://localhost:*`), y responde la consulta previa `OPTIONS` que hace el navegador antes del `POST`.

**La página.** La dirección del servidor se pone al armar la página, en la variable `VITE_MP_API`. Esa dirección no es secreta: va en el workflow de GitHub Actions. Sin esa variable, la página usa `/api/mp`, que es lo de la compu. La pantalla de pago no cambia en nada más: si el servidor responde `listo: true` usa Mercado Pago, y si no, la simulación.

## Cómo volver atrás

- Para que la página vuelva a la simulación: sacar `VITE_MP_API` del workflow y hacer push, o borrar la clave en Netlify.
- Para deshacer todo: revertir el commit en `main`. GitHub Pages vuelve a publicar la versión anterior en uno o dos minutos.

## Lo que hace Cris (porque son cuentas y claves suyas)

1. Crear la cuenta de Netlify y conectarla con GitHub.
2. Crear el sitio desde el repositorio. La configuración ya viene en el repositorio.
3. Cargar `MP_ACCESS_TOKEN` en las variables de entorno del sitio.
4. Pasarle a Claude la dirección del sitio de Netlify, por ejemplo `https://algo.netlify.app`.

## Qué se sube a `main`

Propuesta: solo lo de Mercado Pago (este trabajo y el anterior). Los cambios de efectos que están sin commitear en esta rama quedan donde están hasta que Cris diga qué hacer con ellos.

## Lo que queda para quien lo construya

- Cómo se escribe la función de Netlify y el `netlify.toml`: carpeta de funciones, ruta `/api/mp/*` y una carpeta de publicación mínima, porque el sitio no publica la tienda.
- La forma exacta de la respuesta de `GET /users/me` para reconocer una cuenta de prueba (el `nickname` empieza con `TESTUSER`, o `tags` incluye `test_user`). Hay que confirmarla con la clave de prueba real.
- Dónde vive la lógica compartida entre el plugin de Vite y la función de Netlify. Hoy está en `frontend/mp-dev/`, y el nombre ya no le queda bien.

## Cómo se prueba

- Pruebas automáticas de la lógica (`npm test`), sumando el caso de la clave que no es de prueba y el de la consulta sin memoria.
- En la compu: `npm run dev` sigue cobrando como hoy.
- La función de Netlify se puede probar en la compu antes de subirla (`netlify dev` o llamando al handler directamente).
- Ya publicado: desde el celular de Cris, un pago completo con titular APRO y un rechazo con OTHE. Ese pago lo hace Cris.
