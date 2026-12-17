# Volver a la tienda después de pagar en Mercado Pago

Fecha: 2026-12-17 · Sigue a `2026-12-17-mercado-pago-en-la-web-design.md` · Tamaño: cambio chico

## Para qué

En la página publicada, cuando se termina de pagar, Mercado Pago tiene que volver solo a la tienda para mostrar el pedido confirmado, sin que el cliente vuelva a mano a otra pestaña.

## Objetivos y límites

- Solo en la página publicada (`https://crisballespin15.github.io/gem-indumentaria/`). En la compu sigue la otra pestaña con espera, porque Mercado Pago no permite volver a `localhost`.
- En la web, Mercado Pago se abre en la **misma pestaña**: la tienda guarda el pedido en curso en la pestaña (`sessionStorage`), y una pestaña nueva no lo tiene.
- Al volver, la tienda no confía en lo que dice la dirección: le pregunta al servidor (`/api/mp/pago`) y confirma recién con `aprobado`.
- El servidor arma la vuelta solo si el pedido viene del origen de la tienda. Así no sirve para mandar gente a otro sitio.

## Formas consideradas

1. **Misma pestaña con `back_urls` y `auto_return: 'approved'` (la elegida).** Es como funciona cualquier tienda online.
2. **Otra pestaña con `back_urls`.** Descartada: la pestaña que vuelve no tiene el pedido, y quedan dos pestañas de la tienda abiertas.

## Cómo funciona

- **Servidor:** `vueltaPara(origen)` devuelve `URL_TIENDA` solo para `https://crisballespin15.github.io`. Con vuelta, la preferencia lleva `back_urls` (success, failure y pending a `URL_TIENDA`) y `auto_return: 'approved'`. La respuesta de `/preferencia` suma `vuelve: true|false`.
- **Antes de ir a Mercado Pago:** si `vuelve`, el link se abre en la misma pestaña, y se guarda `{ ref, url }` en `sessionStorage['gem-mp-pago']`.
- **Al volver:** Mercado Pago agrega `?…&preference_id=…` a la dirección. Al arrancar, la página toma `preference_id`, lo guarda en `sessionStorage['gem-mp-volvio']`, limpia la dirección y va a `#/pago`. Si coincide con la `ref` guardada, la pantalla de pago retoma ese pago, sin crear otro, y consulta al servidor hasta saber el resultado.
- **Limpieza:** al confirmar el pedido o tocar "Volver al carrito" se borran `gem-mp-pago` y `gem-mp-volvio`.

## Cómo se prueba

Pruebas automáticas de `vueltaPara`, de la preferencia con y sin vuelta, del servidor según el origen y de la lectura de la vuelta. En la compu sigue la otra pestaña. En la web, la preferencia creada tiene `back_urls` y `auto_return` (se lee de Mercado Pago), y el botón no abre otra pestaña. El pago completo lo hace Cris desde el cel, con la tienda abierta en incógnito.
