import { Link, useParams } from 'react-router-dom'
import { useStore, pesos, fechaEntrega, fechaLarga, MEDIOS } from '../store'

export default function PedidoConfirmado() {
  const { numero } = useParams()
  const { pedidos, config } = useStore()
  const p = pedidos.find((x) => x.numero === Number(numero))
  if (!p) return <section className="contenedor seccion"><p>Pedido no encontrado.</p></section>
  const dia = fechaLarga(fechaEntrega(p.fecha, config.horaCorte))

  return (
    <section className="contenedor seccion confirmado">
      <div className="caja">
        <p className="estado-pago">Pago acreditado</p>
        <h1>¡Gracias, {p.cliente.nombre.split(' ')[0]}! Tu pedido es el N.º {p.numero}</h1>

        <div className="codigo">
          <span>Tu código de {p.entrega === 'envio' ? 'entrega' : 'retiro'}</span>
          <b>{p.codigo}</b>
          <small>
            {p.entrega === 'envio'
              ? 'El cadete te lo va a pedir al entregar. No lo compartas antes.'
              : 'Decilo en el local para retirar. Si manda a otra persona o un Uber, pasale este código.'}
          </small>
        </div>

        <p className="nota">
          {p.entrega === 'envio'
            ? <>Lo recibís el <b>{dia}</b> en {p.cliente.direccion}, {p.cliente.localidad}.</>
            : <>Lo podés retirar desde el <b>{dia}</b> en Belgrano 93, Banda del Río Salí (lun a vie 9 a 13 y 17 a 21 hs, sáb 9 a 13 hs).</>}
        </p>

        <table className="tabla">
          <tbody>
            {p.items.map((i) => (
              <tr key={i.productId + i.talle}>
                <td>{i.cant} × {i.nombre}<br /><span className="tenue chico">{i.colegio}, talle {i.talle.split(' ')[0]}</span></td>
                <td className="der">{pesos(i.precio * i.cant)}</td>
              </tr>
            ))}
            {p.descuento > 0 && <tr><td>Descuento</td><td className="der">−{pesos(p.descuento)}</td></tr>}
            {p.envio > 0 && <tr><td>Envío</td><td className="der">{pesos(p.envio)}</td></tr>}
            <tr className="total"><td>Total pagado</td><td className="der">{pesos(p.total)}</td></tr>
          </tbody>
        </table>
        <p className="tenue chico">{MEDIOS[p.medioPago]}{p.cuotas > 1 ? ` · ${p.cuotas} cuotas` : ''}</p>
        <p className="tenue chico">Sacale una captura a esta pantalla para tener el código a mano. Para ver en qué paso está tu pedido, entrá a "Mi pedido" con el número {p.numero} y tu celular.</p>
        <div className="botones-fila">
          <Link to={`/seguimiento?n=${p.numero}`} className="btn btn--negro">Seguir mi pedido</Link>
          <Link to="/colegios" className="btn btn--borde">Seguir comprando</Link>
        </div>
      </div>
    </section>
  )
}
