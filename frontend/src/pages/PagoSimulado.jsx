import { useNavigate, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useStore, pesos, MEDIOS } from '../store'
import PagoMercadoPago from './PagoMercadoPago'
import { MP_API } from '../mpApi'
import { CLAVE_VOLVIO } from '../vueltaMp'

// Si corre el servidor de prueba de Mercado Pago (npm run dev + clave en .env.local), se cobra con Mercado Pago.
// Si no (la página publicada, o sin clave), queda la simulación.
// En la versión final el pedido se confirma recién cuando Mercado Pago avisa que el pago se acreditó.
export default function PagoSimulado() {
  const { confirmarPedido } = useStore()
  const nav = useNavigate()
  const [error, setError] = useState('')
  const [procesando, setProcesando] = useState(false)
  const [modo, setModo] = useState('cargando') // cargando | mp | simulado
  const [datos] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('gem-checkout')) } catch { return null }
  })

  // Si volvimos de Mercado Pago, la pantalla de pago confirma aunque esta pestaña no tenga el pedido.
  const [volvio] = useState(() => {
    try { return sessionStorage.getItem(CLAVE_VOLVIO) } catch { return null }
  })

  useEffect(() => {
    let ignorar = false
    fetch(`${MP_API}/estado`)
      .then((r) => (r.ok ? r.json() : null))
      .then((e) => { if (!ignorar) setModo(e?.listo ? 'mp' : 'simulado') })
      .catch(() => { if (!ignorar) setModo('simulado') })
    return () => { ignorar = true }
  }, [])

  if (!datos && !volvio) return <Navigate to="/carrito" replace />
  if (modo === 'cargando') return <section className="contenedor seccion pasarela"><div className="caja"><p className="tenue">Preparando el pago…</p></div></section>
  if (modo === 'mp') return <PagoMercadoPago datos={datos} />
  if (!datos) return <Navigate to="/carrito" replace />

  function aprobar() {
    setProcesando(true)
    setTimeout(() => {
      const r = confirmarPedido(datos)
      if (r?.error) {
        setProcesando(false)
        setError('Mientras pagabas se agotó alguna prenda. Revisá el carrito.')
        return
      }
      sessionStorage.removeItem('gem-checkout')
      nav(`/pedido/${r.numero}`, { replace: true })
    }, 900)
  }

  return (
    <section className="contenedor seccion pasarela">
      <div className="caja">
        <p className="estado-pago estado-pago--sim">Esto es una simulación del pago</p>
        <h1>Pagar {pesos(datos.total)}</h1>
        <p className="tenue">{MEDIOS[datos.medioPago]}{datos.cuotas > 1 ? ` · ${datos.cuotas} cuotas` : ''}</p>
        <p className="nota">
          En la página real, acá se abre Mercado Pago para pagar. El pedido entra al sistema recién cuando el pago queda acreditado,
          así nunca se despacha algo sin cobrar.
        </p>
        {error && <p className="nota nota--alerta">{error}</p>}
        <div className="pasarela__botones">
          <button className="btn btn--rojo" onClick={aprobar} disabled={procesando}>{procesando ? 'Procesando…' : 'Simular pago aprobado'}</button>
          <button className="btn btn--borde" onClick={() => nav('/carrito')} disabled={procesando}>Volver al carrito</button>
        </div>
      </div>
    </section>
  )
}
