import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useStore, pesos, calcularTotales, fechaEntrega, fechaLarga } from '../store'
import Prenda from '../components/Prenda'
import { olvidarPago } from '../vueltaMp'

export default function Carrito() {
  const { carrito, producto, colegio, cambiarCant, config } = useStore()
  const nav = useNavigate()
  const [entrega, setEntrega] = useState('envio')
  const [medioPago, setMedioPago] = useState('mp_dinero')
  const [cuotas, setCuotas] = useState(1)
  const [cliente, setCliente] = useState({ nombre: '', celular: '', direccion: '', localidad: config.zonasEnvio[0] || '' })
  const [acepto, setAcepto] = useState(false)
  const [errores, setErrores] = useState({})

  const items = carrito
    .map((i) => {
      const p = producto(i.productId)
      if (!p) return null
      return { ...i, nombre: p.nombre, precio: p.precio, tipo: p.tipo, color: p.color, imagen: p.imagen, colegio: colegio(p.colegio)?.nombre || '', stock: p.talles[i.talle] ?? 0 }
    })
    .filter(Boolean)

  const fueraDeZona = entrega === 'envio' && cliente.localidad === 'otra'
  const tot = calcularTotales(items, medioPago, entrega, config)
  const estimada = fechaEntrega(new Date(), config.horaCorte)
  const set = (k) => (e) => setCliente({ ...cliente, [k]: e.target.value })

  function irAPagar(e) {
    e.preventDefault()
    const err = {}
    if (cliente.nombre.trim().length < 3) err.nombre = 'Ingresá nombre y apellido'
    if (cliente.celular.replace(/\D/g, '').length < 8) err.celular = 'Ingresá un celular válido'
    if (entrega === 'envio' && cliente.direccion.trim().length < 4) err.direccion = 'Ingresá la dirección de entrega'
    if (fueraDeZona) err.localidad = 'Fuera de la zona de envío: elegí retiro en el local'
    if (!acepto) err.acepto = 'Tenés que aceptar la política de cambios'
    setErrores(err)
    if (Object.keys(err).length) return
    const datos = {
      cliente: { ...cliente, direccion: entrega === 'envio' ? cliente.direccion : '', localidad: entrega === 'envio' ? cliente.localidad : '' },
      entrega, medioPago, cuotas: medioPago === 'tarjeta' ? cuotas : 1,
      items: items.map(({ productId, nombre, colegio, talle, cant, precio }) => ({ productId, nombre, colegio, talle, cant, precio })),
      ...tot,
    }
    olvidarPago() // pedido nuevo: no se retoma un pago anterior de Mercado Pago
    sessionStorage.setItem('gem-checkout', JSON.stringify(datos))
    nav('/pago')
  }

  if (!items.length) {
    return (
      <section className="contenedor seccion vacio">
        <h1>Tu carrito está vacío</h1>
        <p className="tenue">Elegí el colegio para ver las prendas del uniforme.</p>
        <Link to="/colegios" className="btn btn--rojo">Ver colegios</Link>
      </section>
    )
  }

  return (
    <section className="contenedor seccion">
      <h1>Tu pedido</h1>
      <form className="checkout" onSubmit={irAPagar} noValidate>
        <div className="checkout__izq">
          <div className="caja">
            <h2 className="caja__titulo">Prendas</h2>
            {items.map((i) => (
              <div className="item" key={i.productId + i.talle}>
                <div className="item__img">{i.imagen ? <img src={i.imagen} alt="" /> : <Prenda tipo={i.tipo} color={i.color} />}</div>
                <div className="item__info">
                  <b>{i.nombre}</b>
                  <span>{i.colegio}</span>
                  <span>Talle {i.talle.split(' ')[0]}, {pesos(i.precio)} cada una</span>
                </div>
                <div className="cantidad">
                  <button type="button" onClick={() => cambiarCant(i.productId, i.talle, i.cant - 1)} aria-label="Restar">−</button>
                  <span>{i.cant}</span>
                  <button type="button" onClick={() => cambiarCant(i.productId, i.talle, i.cant + 1)} disabled={i.cant >= i.stock} aria-label="Sumar">+</button>
                </div>
                <b className="item__total">{pesos(i.precio * i.cant)}</b>
              </div>
            ))}
          </div>

          <div className="caja">
            <h2 className="caja__titulo">Entrega</h2>
            <div className="opciones">
              <label className={'opcion' + (entrega === 'envio' ? ' opcion--activa' : '')}>
                <input type="radio" checked={entrega === 'envio'} onChange={() => setEntrega('envio')} />
                <div><b>Envío a domicilio: {pesos(config.costoEnvio)}</b><span>Solo en {config.zonasEnvio.join(', ')}</span></div>
              </label>
              <label className={'opcion' + (entrega === 'retiro' ? ' opcion--activa' : '')}>
                <input type="radio" checked={entrega === 'retiro'} onChange={() => setEntrega('retiro')} />
                <div><b>Retiro en el local: gratis</b><span>Belgrano 93, Banda del Río Salí. Podés mandar a alguien con el código.</span></div>
              </label>
            </div>
            <p className="nota">
              Pedidos pagados antes de las {config.horaCorte} hs: {entrega === 'envio' ? 'se entregan' : 'se retiran'} el <b>{fechaLarga(estimada)}</b>.
            </p>
          </div>

          <div className="caja">
            <h2 className="caja__titulo">Tus datos</h2>
            <div className="campos">
              <label>Nombre y apellido<input value={cliente.nombre} onChange={set('nombre')} autoComplete="name" />{errores.nombre && <em>{errores.nombre}</em>}</label>
              <label>Celular<input value={cliente.celular} onChange={set('celular')} inputMode="tel" autoComplete="tel" placeholder="381 …" />{errores.celular && <em>{errores.celular}</em>}</label>
              {entrega === 'envio' && (
                <>
                  <label>Localidad
                    <select value={cliente.localidad} onChange={set('localidad')}>
                      {config.zonasEnvio.map((z) => <option key={z}>{z}</option>)}
                      <option value="otra">Otra localidad</option>
                    </select>
                    {errores.localidad && <em>{errores.localidad}</em>}
                  </label>
                  <label>Dirección<input value={cliente.direccion} onChange={set('direccion')} autoComplete="street-address" placeholder="Calle, número, referencia" />{errores.direccion && <em>{errores.direccion}</em>}</label>
                </>
              )}
            </div>
            {fueraDeZona && (
              <p className="nota nota--alerta">
                No hacemos envíos a esa localidad. Podés elegir <button type="button" className="link" onClick={() => setEntrega('retiro')}>retiro en el local</button> y
                mandar a buscarlo (un Uber o cadete) con tu código de entrega.
              </p>
            )}
          </div>

          <div className="caja">
            <h2 className="caja__titulo">Forma de pago</h2>
            <div className="opciones">
              <label className={'opcion' + (medioPago === 'mp_dinero' ? ' opcion--activa' : '')}>
                <input type="radio" checked={medioPago === 'mp_dinero'} onChange={() => setMedioPago('mp_dinero')} />
                <div><b>Mercado Pago, con {config.descuentoTransferencia}% de descuento</b><span>Con dinero en cuenta o transferencia dentro de Mercado Pago</span></div>
              </label>
              <label className={'opcion' + (medioPago === 'tarjeta' ? ' opcion--activa' : '')}>
                <input type="radio" checked={medioPago === 'tarjeta'} onChange={() => setMedioPago('tarjeta')} />
                <div><b>Tarjeta de débito o crédito, precio de lista</b><span>Visa, Mastercard, Cabal, American Express y Naranja</span></div>
              </label>
            </div>
            {medioPago === 'tarjeta' && (
              <label className="cuotas">Cuotas
                <select value={cuotas} onChange={(e) => setCuotas(Number(e.target.value))}>
                  <option value={1}>1 pago</option>
                  <option value={3}>3 cuotas</option>
                  <option value={6}>6 cuotas</option>
                </select>
              </label>
            )}
          </div>
        </div>

        <aside className="checkout__der">
          <div className="caja resumen">
            <h2 className="caja__titulo">Resumen</h2>
            <div className="fila"><span>Subtotal</span><span>{pesos(tot.subtotal)}</span></div>
            {tot.descuento > 0 && <div className="fila verde"><span>Descuento {config.descuentoTransferencia}%</span><span>−{pesos(tot.descuento)}</span></div>}
            <div className="fila"><span>Envío</span><span>{tot.envio ? pesos(tot.envio) : 'Gratis'}</span></div>
            <div className="fila fila--total"><span>Total</span><span>{pesos(tot.total)}</span></div>
            {medioPago === 'tarjeta' && cuotas > 1 && <p className="tenue chico">{cuotas} cuotas de {pesos(tot.total / cuotas)}</p>}
            <label className="check">
              <input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} />
              <span>Leí la <Link to="/legales#cambios" target="_blank" className="link">política de cambios</Link>: los cambios se hacen solo en el local, con la prenda en las mismas condiciones.</span>
            </label>
            {errores.acepto && <em className="error">{errores.acepto}</em>}
            <button className="btn btn--rojo btn--ancho">Ir a pagar</button>
          </div>
        </aside>
      </form>
    </section>
  )
}
