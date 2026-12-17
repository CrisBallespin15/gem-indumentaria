// Servidor de Mercado Pago para la prueba: lo usan el plugin de Vite (npm run dev) y la función de Netlify.
// No guarda nada entre consultas: la ref es el id de la preferencia y el monto se lee de Mercado Pago.
// Solo trabaja con claves de cuentas de prueba, porque los precios llegan desde el navegador.
import { randomUUID } from 'node:crypto'
import { armarPreferencia, elegirLink, estadoDelPago, vueltaPara } from './logica.js'

const API = 'https://api.mercadopago.com'

// El pedido que se guardó en el cobro al crearlo (solo los cobros de la tienda publicada lo tienen).
function pedidoGuardado(pref) {
  try {
    return JSON.parse(pref.metadata?.pedido_gem) || null
  } catch {
    return null
  }
}

class ErrorHttp extends Error {
  constructor(status, mensaje) {
    super(mensaje)
    this.status = status
  }
}

export function crearServidorMp({ token, fetch = globalThis.fetch }) {
  let esPrueba // promesa: se pregunta una sola vez por instancia

  async function llamarMp(ruta, opciones = {}) {
    const r = await fetch(API + ruta, {
      ...opciones,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...opciones.headers },
    })
    const cuerpo = await r.json().catch(() => ({}))
    if (!r.ok) {
      console.warn(`[mercado-pago] ${ruta.split('?')[0]} respondió ${r.status}: ${cuerpo.message || cuerpo.error || 'sin detalle'}`)
      throw new ErrorHttp(502, `Mercado Pago respondió ${r.status}`)
    }
    return cuerpo
  }

  function claveDePrueba() {
    if (!token) return Promise.resolve(false)
    esPrueba ??= llamarMp('/users/me')
      .then((u) => Array.isArray(u.tags) && u.tags.includes('test_user'))
      .catch(() => {
        esPrueba = undefined // si falló la consulta, se reintenta la próxima vez
        return false
      })
    return esPrueba
  }

  async function crearPreferencia(pedido, vuelta) {
    if (!(await claveDePrueba())) throw new ErrorHttp(503, 'Solo se aceptan claves de prueba')
    let cuerpo
    try {
      cuerpo = armarPreferencia(pedido, randomUUID(), { vuelta })
    } catch (e) {
      throw new ErrorHttp(400, e.message)
    }
    const pref = await llamarMp('/checkout/preferences', { method: 'POST', body: JSON.stringify(cuerpo) })
    return { ref: pref.id, url: elegirLink(pref, token), vuelve: Boolean(vuelta) }
  }

  async function consultarPago(ref) {
    if (!ref) throw new ErrorHttp(400, 'Falta la referencia del pago')
    const pref = await llamarMp(`/checkout/preferences/${encodeURIComponent(ref)}`)
    const busqueda = await llamarMp(`/v1/payments/search?external_reference=${encodeURIComponent(pref.external_reference)}&sort=date_created&criteria=desc`)
    const estado = estadoDelPago(busqueda, pref.items?.[0]?.unit_price)
    if (estado.estado !== 'aprobado') return estado
    const pedido = pedidoGuardado(pref)
    return pedido ? { ...estado, pedido } : estado
  }

  async function responderA({ metodo, ruta, query, leerCuerpo, origen }) {
    const r = ruta.replace(/\/+$/, '')
    if (metodo === 'GET' && r === '/estado') return { listo: await claveDePrueba() }
    if (metodo === 'POST' && r === '/preferencia') {
      let pedido
      try {
        pedido = await leerCuerpo()
      } catch {
        throw new ErrorHttp(400, 'El pedido no es JSON')
      }
      return crearPreferencia(pedido, vueltaPara(origen))
    }
    if (metodo === 'GET' && r === '/pago') return consultarPago(query.get('ref'))
    throw new ErrorHttp(404, 'No existe')
  }

  return {
    async atender(pedido) {
      try {
        return { status: 200, datos: await responderA(pedido) }
      } catch (e) {
        if (e instanceof ErrorHttp) return { status: e.status, datos: { error: e.message } }
        console.warn('[mercado-pago] error inesperado:', e?.message)
        return { status: 500, datos: { error: 'Error inesperado' } }
      }
    },
  }
}
