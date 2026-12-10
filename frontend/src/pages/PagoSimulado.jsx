import { useNavigate, Navigate } from 'react-router-dom'
import { useState } from 'react'
import { useStore, pesos, MEDIOS } from '../store'

// En la versión final este paso redirige al checkout de Mercado Pago.
// El pedido se confirma recién cuando Mercado Pago avisa que el pago se acreditó.
export default function PagoSimulado() {
  const { confirmarPedido } = useStore()
  const nav = useNavigate()
  const [error, setError] = useState('')
  const [procesando, setProcesando] = useState(false)
  const [datos] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('gem-checkout')) } catch { return null }
  })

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
