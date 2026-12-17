// Vuelta desde Mercado Pago (solo en la página publicada: Mercado Pago no vuelve a localhost).
// Al crear el cobro, la tienda lo anota en este navegador (localStorage, lo comparten sus pestañas)
// con el pedido que se está pagando. Al volver, Mercado Pago agrega ?…&preference_id=… a la
// dirección; main.jsx lo anota en CLAVE_VOLVIO (de esta pestaña) y la pantalla de pago busca el cobro.
// El pedido no sale del navegador: Mercado Pago ni el servidor reciben los datos del cliente,
// y un link de vuelta ajeno no confirma nada porque ese cobro no está anotado acá.
export const CLAVE_COBROS = 'gem-mp-cobros'
export const CLAVE_VOLVIO = 'gem-mp-volvio'
const MAX_COBROS = 10

export function preferenciaDeLaVuelta(search) {
  return new URLSearchParams(search).get('preference_id') || null
}

function leerCobros(texto) {
  try {
    const lista = JSON.parse(texto)
    return Array.isArray(lista) ? lista : []
  } catch {
    return []
  }
}

// Anota un cobro creado en este navegador ({ ref, url, datos }); guarda solo los últimos.
export function anotarCobro(texto, cobro) {
  return JSON.stringify([...leerCobros(texto).filter((c) => c.ref !== cobro.ref), cobro].slice(-MAX_COBROS))
}

export function quitarCobro(texto, ref) {
  return JSON.stringify(leerCobros(texto).filter((c) => c.ref !== ref))
}

// El cobro al que volvió Mercado Pago, si se creó en este navegador; si no, null.
export function cobroDeLaVuelta(volvio, texto) {
  if (!volvio) return null
  return leerCobros(texto).find((c) => c.ref === volvio) ?? null
}

// Se borra al confirmar, al volver al carrito y al empezar un pedido nuevo.
export function olvidarPago() {
  try {
    sessionStorage.removeItem(CLAVE_VOLVIO)
    sessionStorage.removeItem('gem-mp-pago') // clave de la versión anterior
  } catch { /* nada que borrar */ }
}
