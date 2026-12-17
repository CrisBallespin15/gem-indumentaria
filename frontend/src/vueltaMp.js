// Vuelta desde Mercado Pago (solo en la página publicada: Mercado Pago no vuelve a localhost).
// Antes de ir a pagar se guarda { ref, url } en CLAVE_PAGO; al volver, Mercado Pago agrega
// ?…&preference_id=… a la dirección y main.jsx lo anota en CLAVE_VOLVIO para retomar el pago.
export const CLAVE_PAGO = 'gem-mp-pago'
export const CLAVE_VOLVIO = 'gem-mp-volvio'

export function preferenciaDeLaVuelta(search) {
  return new URLSearchParams(search).get('preference_id') || null
}

// Al volver se retoma el pago que dice Mercado Pago, aunque esta pestaña no lo haya guardado
// (por ejemplo, si el pago se abrió en otra pestaña o en la app). El link para volver a pagar
// solo se conoce si esta misma pestaña lo guardó antes de salir.
export function retomarVuelta(volvio, guardadoTexto) {
  if (!volvio) return null
  let guardado = null
  try { guardado = JSON.parse(guardadoTexto) } catch { /* sin link guardado */ }
  const propio = guardado?.ref === volvio // esta pestaña creó este cobro, así que su pedido es el de este cobro
  return { ref: volvio, url: propio ? guardado.url : null, vuelve: true, propio }
}

// El pedido que se confirma: el que viajó dentro del cobro, o si no lo tiene, el de esta pestaña
// (que llega null si esta pestaña no creó ese cobro).
export function pedidoParaConfirmar(respuesta, datos) {
  return respuesta.pedido || datos || null
}

// Se borra al confirmar, al volver al carrito y al empezar un pedido nuevo.
export function olvidarPago() {
  try {
    sessionStorage.removeItem(CLAVE_PAGO)
    sessionStorage.removeItem(CLAVE_VOLVIO)
  } catch { /* nada que borrar */ }
}
