// Vuelta desde Mercado Pago (solo en la página publicada: Mercado Pago no vuelve a localhost).
// Antes de ir a pagar se guarda { ref, url } en CLAVE_PAGO; al volver, Mercado Pago agrega
// ?…&preference_id=… a la dirección y main.jsx lo anota en CLAVE_VOLVIO para retomar el pago.
export const CLAVE_PAGO = 'gem-mp-pago'
export const CLAVE_VOLVIO = 'gem-mp-volvio'

export function preferenciaDeLaVuelta(search) {
  return new URLSearchParams(search).get('preference_id') || null
}
