import { Link, useParams } from 'react-router-dom'
import { useState } from 'react'
import { useStore, pesos, stockTotal } from '../store'
import Prenda from '../components/Prenda'
import TablaTalles from '../components/TablaTalles'

function TarjetaProducto({ p }) {
  const { agregar, carrito, config } = useStore()
  const [talle, setTalle] = useState('')
  const [tabla, setTabla] = useState(false)
  const [ok, setOk] = useState(false)
  const agotado = stockTotal(p) === 0
  const enCarrito = carrito.find((i) => i.productId === p.id && i.talle === talle)?.cant || 0
  const disponible = talle ? p.talles[talle] - enCarrito : 0

  function sumar() {
    agregar(p.id, talle, 1)
    setOk(true)
    setTimeout(() => setOk(false), 1600)
  }

  return (
    <article className={'producto' + (agotado ? ' producto--agotado' : '')}>
      <div className="producto__img">
        {p.imagen ? <img src={p.imagen} alt={p.nombre} /> : <Prenda tipo={p.tipo} color={p.color} />}
        {agotado && <span className="sello">Sin stock</span>}
      </div>
      <div className="producto__cuerpo">
        <h3>{p.nombre}</h3>
        <p className="producto__precio">{pesos(p.precio)}</p>
        <p className="producto__desc">{pesos(p.precio * (1 - config.descuentoTransferencia / 100))} pagando con dinero en Mercado Pago</p>

        <p className="producto__paso">{agotado ? 'No hay talles disponibles por ahora.' : 'Elegí el talle:'}</p>

        <div className="talles">
          {Object.entries(p.talles).map(([t, s]) => (
            <button
              key={t}
              className={'talle' + (talle === t ? ' talle--activo' : '') + (s === 0 ? ' talle--agotado' : '')}
              disabled={s === 0}
              onClick={() => setTalle(t)}
              title={s === 0 ? 'Sin stock' : `${s} disponibles`}
            >
              {t.split(' ')[0]}
            </button>
          ))}
        </div>
        <button className="link" onClick={() => setTabla(true)}>¿Qué talle elijo? Ver medidas</button>

        {talle && (
          <p className={'stock-info' + (disponible <= 5 ? ' stock-info--poco' : '')}>
            {disponible > 5 ? `Talle ${talle.split(' ')[0]} disponible` : disponible > 0 ? `Talle ${talle.split(' ')[0]}: quedan ${disponible}` : 'Ya agregaste todas las unidades de este talle'}
          </p>
        )}

        <button className="btn btn--negro btn--ancho" disabled={!talle || disponible <= 0} onClick={sumar}>
          {agotado ? 'Sin stock' : ok ? 'Agregado al carrito' : talle ? 'Agregar al carrito' : 'Primero elegí el talle'}
        </button>
      </div>
      {tabla && <TablaTalles producto={p} onCerrar={() => setTabla(false)} onElegir={(t) => { if (p.talles[t] > 0) setTalle(t); setTabla(false) }} />}
    </article>
  )
}

export default function Colegio() {
  const { id } = useParams()
  const { colegio, productos, carrito } = useStore()
  const c = colegio(id)
  if (!c) return <section className="contenedor seccion"><p>Colegio no encontrado. <Link to="/colegios" className="link">Ver colegios</Link></p></section>
  const lista = productos.filter((p) => p.colegio === id)
  const cant = carrito.reduce((a, i) => a + i.cant, 0)

  return (
    <>
      <section className="cabecera-colegio" style={{ '--c': c.color }}>
        <div className="contenedor">
          <Link to="/colegios" className="volver">Volver a todos los colegios</Link>
          <h1>{c.nombre}</h1>
          <p>{c.nivel.replaceAll(' · ', ', ')}. {c.localidad}.</p>
        </div>
      </section>
      <section className="contenedor seccion">
        <div className="grilla-productos">
          {lista.map((p) => <TarjetaProducto key={p.id} p={p} />)}
        </div>
        {!lista.length && <p className="tenue">Todavía no hay prendas cargadas para este colegio.</p>}
      </section>
      {cant > 0 && (
        <Link to="/carrito" className="barra-carrito">
          Ver mi carrito ({cant} {cant === 1 ? 'prenda' : 'prendas'})
        </Link>
      )}
    </>
  )
}
