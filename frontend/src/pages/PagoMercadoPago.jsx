import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore, pesos, MEDIOS } from '../store'
import { MP_API } from '../mpApi'
import { CLAVE_PAGO, CLAVE_VOLVIO } from '../vueltaMp'

const CADA_MS = 3000

// Si volvimos de Mercado Pago con el mismo pago que se guardó antes de salir, se retoma ese.
function pagoParaRetomar() {
  try {
    const guardado = JSON.parse(sessionStorage.getItem(CLAVE_PAGO))
    return guardado?.ref && guardado.ref === sessionStorage.getItem(CLAVE_VOLVIO) ? guardado : null
  } catch {
    return null
  }
}

function olvidarPago() {
  try {
    sessionStorage.removeItem(CLAVE_PAGO)
    sessionStorage.removeItem(CLAVE_VOLVIO)
  } catch { /* nada que borrar */ }
}

// Cobro de prueba con Mercado Pago.
// - Página publicada: Mercado Pago se abre en esta misma pestaña y vuelve sola a la tienda (back_urls).
// - Compu (npm run dev): Mercado Pago no puede volver a localhost, así que se paga en otra pestaña.
// En los dos casos la tienda le pregunta al servidor cada 3 segundos si el pago ya se aprobó,
// y confirma el pedido recién con esa respuesta (no con lo que diga la dirección).
export default function PagoMercadoPago({ datos }) {
  const { confirmarPedido } = useStore()
  const nav = useNavigate()
  const [retomado] = useState(pagoParaRetomar)
  const [link, setLink] = useState(retomado) // { ref, url, vuelve }
  const [fase, setFase] = useState(retomado ? 'esperando' : 'creando') // creando | listo | esperando | fin
  const [aviso, setAviso] = useState('')
  const confirmado = useRef(false)

  useEffect(() => {
    if (retomado) return
    let ignorar = false
    fetch(`${MP_API}/preferencia`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((l) => {
        if (ignorar) return
        if (l.vuelve) {
          try { sessionStorage.setItem(CLAVE_PAGO, JSON.stringify({ ref: l.ref, url: l.url, vuelve: true })) } catch { /* sin sessionStorage */ }
        }
        setLink(l)
        setFase('listo')
      })
      .catch(() => {
        if (ignorar) return
        setFase('fin')
        setAviso('No se pudo abrir Mercado Pago. Probá de nuevo en un rato.')
      })
    return () => { ignorar = true }
  }, [datos, retomado])

  useEffect(() => {
    // Se consulta desde que hay link, no recién al tocarlo: si lo abren con clic del medio
    // o "abrir en pestaña nueva", el onClick no corre y el pago quedaría sin confirmar.
    if (!link || (fase !== 'listo' && fase !== 'esperando')) return
    const id = setInterval(async () => {
      let r
      try {
        r = await fetch(`${MP_API}/pago?ref=` + encodeURIComponent(link.ref)).then((x) => x.json())
      } catch {
        return // si falla una consulta, se reintenta en la próxima
      }
      if (confirmado.current) return
      if (r.estado === 'aprobado') {
        confirmado.current = true
        clearInterval(id)
        olvidarPago()
        const pedido = confirmarPedido({ ...datos, pagoMp: r.pagoId })
        if (pedido?.error) {
          setFase('fin')
          setAviso(`Se acreditó tu pago (n° ${r.pagoId}), pero mientras pagabas se agotó alguna prenda. Escribinos por WhatsApp y lo resolvemos.`)
          return
        }
        sessionStorage.removeItem('gem-checkout')
        nav(`/pedido/${pedido.numero}`, { replace: true })
      } else if (r.estado === 'rechazado') {
        setAviso(link.vuelve
          ? 'El pago fue rechazado. Podés volver a Mercado Pago e intentar con otra tarjeta.'
          : 'El pago fue rechazado. Podés intentar de nuevo en la pestaña de Mercado Pago.')
      } else if (r.estado === 'revisar') {
        clearInterval(id)
        setFase('fin')
        setAviso(`El pago (n° ${r.pagoId}) no coincide con el total del pedido. Revisalo en Mercado Pago.`)
      }
    }, CADA_MS)
    return () => clearInterval(id)
  }, [fase, link, datos, confirmarPedido, nav])

  const hayLink = link && (fase === 'listo' || fase === 'esperando')
  const mismaPestana = Boolean(link?.vuelve)

  return (
    <section className="contenedor seccion pasarela">
      <div className="caja">
        <p className="estado-pago estado-pago--sim">Mercado Pago · modo prueba</p>
        <h1>Pagar {pesos(datos.total)}</h1>
        <p className="tenue">{MEDIOS[datos.medioPago]}{datos.cuotas > 1 ? ` · ${datos.cuotas} cuotas` : ''}</p>
        {fase === 'creando' && <p className="nota">Preparando el pago…</p>}
        {fase === 'listo' && (
          <p className="nota">{mismaPestana
            ? 'Vas a pagar en Mercado Pago y vas a volver acá solo.'
            : 'Mercado Pago se abre en otra pestaña. Cuando termines de pagar, volvé a esta.'}</p>
        )}
        {fase === 'esperando' && (
          <p className="nota" role="status">{mismaPestana
            ? 'Confirmando tu pago…'
            : 'Esperando el pago… Cuando termines en la otra pestaña, esta pantalla se actualiza sola.'}</p>
        )}
        {aviso && <p className="nota nota--alerta" role="alert">{aviso}</p>}
        <div className="pasarela__botones">
          {hayLink && (
            <a
              className="btn btn--rojo"
              href={link.url}
              {...(mismaPestana ? {} : { target: '_blank', rel: 'noopener', onClick: () => setFase('esperando') })}
            >
              {fase !== 'esperando' ? 'Pagar con Mercado Pago' : mismaPestana ? 'Volver a Mercado Pago' : 'Abrir Mercado Pago otra vez'}
            </a>
          )}
          <button className="btn btn--borde" onClick={() => { olvidarPago(); nav('/carrito') }}>Volver al carrito</button>
        </div>
      </div>
    </section>
  )
}
