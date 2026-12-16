import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useStore, pesos, fechaCorta, fechaEntrega, fechaLarga, MEDIOS } from '../store'

// Ticket para impresora térmica / etiquetera de 80 mm. Uno por página.
export default function Ticket() {
  const { numeros } = useParams()
  const { pedidos, config } = useStore()
  const lista = numeros.split(',').map((n) => pedidos.find((p) => p.numero === Number(n))).filter(Boolean)

  useEffect(() => {
    const t = setTimeout(() => window.print(), 400)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="tickets">
      <div className="tickets__barra no-imprimir">
        <button className="btn btn--negro" onClick={() => window.print()}>Imprimir</button>
        <span className="tenue">{lista.length} ticket{lista.length !== 1 && 's'} · formato 80 mm</span>
      </div>
      {lista.map((p) => (
        <div className="ticket" key={p.numero}>
          <div className="ticket__cab">
            <b>GEM INDUMENTARIA</b>
            <span>Belgrano 93 · Banda del Río Salí</span>
          </div>
          <div className="ticket__num">
            <span>PEDIDO N.º {p.numero}</span>
            <b>{p.codigo}</b>
            <span>{p.entrega === 'envio' ? 'ENVÍO A DOMICILIO' : 'RETIRO EN LOCAL'}</span>
          </div>
          <p>{fechaCorta(p.fecha)} · {p.entrega === 'envio' ? 'Entregar' : 'Retira'}: {fechaLarga(fechaEntrega(p.fecha, config.horaCorte))}</p>
          <hr />
          <p><b>{p.cliente.nombre}</b><br />Cel: {p.cliente.celular} {p.entrega === 'envio' && <><br />calle: {p.cliente.direccion}<br />localidad: {p.cliente.localidad}</>}</p>
          <hr />
          {p.items.map((i) => (
            <div className="ticket__item" key={i.productId + i.talle}>
              <div><b>{i.cant} x {i.nombre}</b></div>
              <div>{i.colegio}</div>
              <div className="ticket__talle">TALLE {i.talle.split(' ')[0]}<span>{pesos(i.precio * i.cant)}</span></div>
            </div>
          ))}
          <hr />
          {p.descuento > 0 && <div className="ticket__fila"><span>Descuento</span><span>-{pesos(p.descuento)}</span></div>}
          {p.envio > 0 && <div className="ticket__fila"><span>Envío</span><span>{pesos(p.envio)}</span></div>}
          <div className="ticket__fila ticket__total"><span>TOTAL</span><span>{pesos(p.total)}</span></div>
          <p>{MEDIOS[p.medioPago]}{p.cuotas > 1 ? ` · ${p.cuotas} cuotas` : ''}<br /><b>PAGADO</b></p>
          <hr />
          <p className="ticket__pie">Entregar solo con el código {p.codigo}</p>
        </div>
      ))}
    </div>
  )
}
