import { useState } from 'react'
import { useStore } from '../store'
import { Icono, Explicacion, useAvisos } from './Ayuda'

export default function Config() {
  const { config, guardarConfig, reiniciarDemo } = useStore()
  const { avisar, confirmar } = useAvisos()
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
    avisar('Guardaste los ajustes.')
  }

  return (
    <>
      <div className="admin__cabeza"><h1>Ajustes</h1></div>
      <Explicacion>Cambiá lo que necesites y tocá <b>Guardar cambios</b> al final.</Explicacion>
      <form className="caja config" onSubmit={guardar}>
        <div className="campos campos--2">
          <label>Descuento pagando con dinero en Mercado Pago (%)<input type="number" inputMode="numeric" min="0" max="50" value={c.descuentoTransferencia} onChange={set('descuentoTransferencia')} /><small className="tenue">Ejemplo: 10 es 10% menos.</small></label>
          <label>Costo del envío a domicilio ($)<input type="number" inputMode="numeric" min="0" value={c.costoEnvio} onChange={set('costoEnvio')} /></label>
          <label>Hora de corte de pedidos<input type="number" inputMode="numeric" min="0" max="23" value={c.horaCorte} onChange={set('horaCorte')} /><small className="tenue">Lo que se paga antes de esta hora se entrega al día siguiente.</small></label>
          <label>WhatsApp del negocio<input value={c.whatsapp} onChange={set('whatsapp')} inputMode="tel" /><small className="tenue">Con código de país, sin espacios.</small></label>
        </div>
        <label>Localidades donde lleva el cadete (una por renglón)
          <textarea rows={4} value={c.zonasTexto} onChange={set('zonasTexto')} />
        </label>
        <div className="botones-fila">
          <button className="btn btn--verde btn--grande"><Icono n="check" /> Guardar cambios</button>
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
        <button className="btn btn--borde" onClick={async () => { if (await confirmar({ titulo: '¿Reiniciar la demo?', texto: 'Vuelven las prendas, el stock y los pedidos de ejemplo. Se pierde lo que cargaste.', si: 'Sí, reiniciar', peligro: true })) { reiniciarDemo(); avisar('La demo volvió a los datos de ejemplo.') } }}>Reiniciar datos de la demo</button>
      </div>
    </>
  )
}
