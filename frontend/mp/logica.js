// Lógica pura para cobrar con Mercado Pago (Checkout Pro) en la prueba local.
// No toca la red ni la clave: eso lo hace plugin.js.

// Con "dinero en cuenta" se saca todo lo demás. Mercado Pago no deja excluir account_money.
const SOLO_DINERO_EN_CUENTA = ['credit_card', 'debit_card', 'prepaid_card', 'ticket', 'digital_currency', 'crypto_transfer']
const CUOTAS_MAXIMAS = 6

const PENDIENTES = ['pending', 'in_process', 'authorized', 'in_mediation']
const RECHAZADOS = ['rejected', 'cancelled', 'refunded', 'charged_back']

// Cuerpo de POST https://api.mercadopago.com/checkout/preferences
export function armarPreferencia(pedido, ref, { vuelta } = {}) {
  const total = Number(pedido?.total)
  if (!Array.isArray(pedido?.items) || !pedido.items.length || !(total > 0)) throw new Error('Pedido inválido')

  const detalle = pedido.items
    .map((i) => `${i.cant}× ${i.nombre} (${i.colegio}, T${String(i.talle).split(' ')[0]})`)
    .join(', ')

  return {
    items: [{
      id: 'pedido-gem',
      title: 'Pedido GEM Indumentaria',
      description: detalle.slice(0, 250),
      quantity: 1,
      unit_price: total,
      currency_id: 'ARS',
    }],
    external_reference: ref,
    statement_descriptor: 'GEM INDUMENTARIA',
    payment_methods: pedido.medioPago === 'mp_dinero'
      ? { excluded_payment_types: SOLO_DINERO_EN_CUENTA.map((id) => ({ id })), installments: 1 }
      : { installments: CUOTAS_MAXIMAS },
    // Solo para la tienda publicada: Mercado Pago no permite volver a localhost.
    // El pedido viaja dentro del cobro para confirmarlo aunque la vuelta caiga en otra pestaña.
    ...(vuelta && {
      back_urls: { success: vuelta, failure: vuelta, pending: vuelta },
      auto_return: 'approved',
      metadata: { pedido_gem: JSON.stringify(pedido) },
    }),
  }
}

// Las credenciales viejas de prueba (TEST-) usan el checkout sandbox; las de cuentas de prueba (APP_USR-), el normal.
export function elegirLink(preferencia, token) {
  return String(token).startsWith('TEST-') ? preferencia.sandbox_init_point : preferencia.init_point
}

// Lee la respuesta de GET /v1/payments/search. Aprobado gana a pendiente, y pendiente a rechazado.
export function estadoDelPago(busqueda, montoEsperado) {
  const pagos = busqueda?.results ?? []
  if (!pagos.length) return { estado: 'nada' }

  const aprobado = pagos.find((p) => p.status === 'approved')
  if (aprobado) {
    const coincide = Math.abs(Number(aprobado.transaction_amount) - Number(montoEsperado)) <= 0.5
    return { estado: coincide ? 'aprobado' : 'revisar', pagoId: aprobado.id }
  }
  if (pagos.some((p) => PENDIENTES.includes(p.status))) return { estado: 'pendiente' }
  if (pagos.some((p) => RECHAZADOS.includes(p.status))) return { estado: 'rechazado' }
  return { estado: 'pendiente' }
}

// Quién puede llamar al servidor desde el navegador: la tienda publicada y la compu de desarrollo.
const ORIGEN_TIENDA = 'https://crisballespin15.github.io'
export const URL_TIENDA = 'https://crisballespin15.github.io/gem-indumentaria/'
const ORIGEN_LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/

export function cabecerasCors(origen) {
  const permitido = origen === ORIGEN_TIENDA || ORIGEN_LOCAL.test(origen ?? '')
  if (!permitido) return { Vary: 'Origin' }
  return {
    'Access-Control-Allow-Origin': origen,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  }
}

// A dónde vuelve Mercado Pago después de pagar: solo a la tienda publicada, nunca a otro sitio.
export function vueltaPara(origen) {
  return origen === ORIGEN_TIENDA ? URL_TIENDA : undefined
}
