// Vuelta desde Mercado Pago (solo en la página publicada: Mercado Pago no vuelve a localhost).
// Al crear el cobro, la tienda lo anota en este navegador (localStorage, lo comparten sus pestañas)
// con el pedido que se está pagando. Al volver, Mercado Pago agrega ?…&preference_id=… a la
// dirección; main.jsx lo anota en CLAVE_VOLVIO (de esta pestaña) y la pantalla de pago busca el cobro.
// El pedido no sale del navegador: Mercado Pago ni el servidor reciben los datos del cliente,
// y un link de vuelta ajeno no confirma nada porque ese cobro no está anotado acá.
export const CLAVE_COBROS = 'gem-mp-cobros'
export const CLAVE_VOLVIO = 'gem-mp-volvio'
export const CLAVE_PAGO = 'gem-mp-pago' // copia en la pestaña: { ref, url } del último cobro que creó
const MAX_COBROS = 10

export function preferenciaDeLaVuelta(search) {
  return new URLSearchParams(search).get('preference_id') || null
}

function leerJson(texto) {
  try {
    return JSON.parse(texto)
  } catch {
    return null
  }
}

function leerCobros(texto) {
  const lista = leerJson(texto)
  return Array.isArray(lista) ? lista : []
}

// Anota un cobro creado en este navegador ({ ref, url, datos }); guarda solo los últimos.
export function anotarCobro(texto, cobro) {
  return JSON.stringify([...leerCobros(texto).filter((c) => c.ref !== cobro.ref), cobro].slice(-MAX_COBROS))
}

export function quitarCobro(texto, ref) {
  return JSON.stringify(leerCobros(texto).filter((c) => c.ref !== ref))
}

// El cobro al que volvió Mercado Pago ({ ref, url, datos }), o null si no se creó acá:
// 1. el anotado en este navegador (sirve desde cualquier pestaña);
// 2. si no, el de esta pestaña, solo si ella creó ese cobro (`pestana.pago`, CLAVE_PAGO)
//    y tiene su pedido (`pestana.checkout`). Pasa si el cobro lo creó una versión anterior
//    de la página que seguía abierta, o si el navegador no deja usar localStorage.
export function cobroDeLaVuelta(volvio, texto, pestana = {}) {
  if (!volvio) return null
  const anotado = leerCobros(texto).find((c) => c.ref === volvio)
  if (anotado) return anotado
  const pago = leerJson(pestana.pago)
  const datos = leerJson(pestana.checkout)
  return pago?.ref === volvio && datos ? { ref: volvio, url: pago.url ?? null, datos } : null
}

// Se borra al confirmar, al volver al carrito y al empezar un pedido nuevo.
export function olvidarPago() {
  try {
    sessionStorage.removeItem(CLAVE_VOLVIO)
    sessionStorage.removeItem(CLAVE_PAGO)
  } catch { /* nada que borrar */ }
}
