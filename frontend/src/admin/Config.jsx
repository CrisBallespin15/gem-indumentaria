import { useState } from 'react'
import { useStore } from '../store'

export default function Config() {
  const { config, guardarConfig, reiniciarDemo } = useStore()
  const [c, setC] = useState({ ...config, zonasTexto: config.zonasEnvio.join('\n') })
  const [ok, setOk] = useState(false)
  const set = (k) => (e) => { setC({ ...c, [k]: e.target.value }); setOk(false) }

  function guardar(e) {
    e.preventDefault()
    guardarConfig({
      descuentoTransferencia: Number(c.descuentoTransferencia) || 0,
      costoEnvio: Number(c.costoEnvio) || 0,
      horaCorte: Math.min(23, Math.max(0, Number(c.horaCorte) || 18)),
      zonasEnvio: c.zonasTexto.split('\n').map((z) => z.trim()).filter(Boolean),
      whatsapp: c.whatsapp.replace(/\D/g, ''),
    })
    setOk(true)
  }

  return (
    <>
      <div className="admin__cabeza"><h1>Configuración</h1></div>
      <form className="caja config" onSubmit={guardar}>
        <div className="campos campos--2">
          <label>Descuento pagando con dinero en cuenta (%)<input type="number" min="0" max="50" value={c.descuentoTransferencia} onChange={set('descuentoTransferencia')} /></label>
          <label>Costo de envío ($)<input type="number" min="0" value={c.costoEnvio} onChange={set('costoEnvio')} /></label>
          <label>Hora de corte de pedidos<input type="number" min="0" max="23" value={c.horaCorte} onChange={set('horaCorte')} /><small className="tenue">Lo que se paga antes de esta hora se entrega al día siguiente.</small></label>
          <label>WhatsApp del negocio<input value={c.whatsapp} onChange={set('whatsapp')} /></label>
        </div>
        <label>Localidades con envío (una por renglón)
          <textarea rows={4} value={c.zonasTexto} onChange={set('zonasTexto')} />
        </label>
        <div className="botones-fila">
          <button className="btn btn--rojo">Guardar cambios</button>
          {ok && <span className="verde">Guardado ✓</span>}
        </div>
      </form>

      <div className="caja">
        <h2 className="caja__titulo">Conexiones de la versión final</h2>
        <ul className="conexiones">
          <li><b>Mercado Pago</b><span>Cobro online con la cuenta de GEM. El pedido entra cuando se acredita el pago.</span><em>Pendiente</em></li>
          <li><b>ARCA</b><span>Factura electrónica automática por cada venta.</span><em>Pendiente</em></li>
          <li><b>Etiquetera</b><span>Tickets de 80 mm desde la computadora del local.</span><em className="verde">Listo</em></li>
        </ul>
      </div>

      <div className="caja">
        <h2 className="caja__titulo">Demo</h2>
        <p className="tenue">Vuelve los productos, el stock y los pedidos a los datos de ejemplo.</p>
        <button className="btn btn--borde" onClick={() => { if (confirm('¿Reiniciar todos los datos de la demo?')) reiniciarDemo() }}>Reiniciar datos de la demo</button>
      </div>
    </>
  )
}
