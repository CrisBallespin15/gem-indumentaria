import { useCallback, useEffect, useRef, useState } from 'react'
import { useStore, pesos, stockTotal } from '../store'
import { Escenario } from './TarjetaProducto'
import FichaProducto from './FichaProducto'

// Lo más vendido: unidades vendidas por prenda en los pedidos (sin contar los cancelados).
// Solo prendas con stock; como máximo 10.
function masVendidos(productos, pedidos) {
  const vendidas = {}
  pedidos.filter((ped) => ped.estado !== 'cancelado').forEach((ped) => ped.items.forEach((i) => { vendidas[i.productId] = (vendidas[i.productId] || 0) + i.cant }))
  return productos
    .filter((p) => vendidas[p.id] > 0 && stockTotal(p) > 0)
    .sort((a, b) => vendidas[b.id] - vendidas[a.id])
    .slice(0, 10)
}

export default function Carrusel() {
  const { productos, colegios, pedidos } = useStore()
  const pista = useRef(null)
  const [pos, setPos] = useState({ inicio: true, fin: false })
  const [abierta, setAbierta] = useState(null)
  const cerrar = useCallback(() => setAbierta(null), [])
  const lista = masVendidos(productos, pedidos)

  function actualizar() {
    const el = pista.current
    if (!el) return
    setPos({ inicio: el.scrollLeft < 8, fin: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 })
  }
  useEffect(actualizar, [lista.length])

  function mover(dir) {
    const el = pista.current
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: 'smooth' })
  }

  if (!lista.length) return null

  return (
    <section className="carrusel" aria-roledescription="carrusel" aria-label="Lo más vendido">
      <div className="contenedor">
        <div className="carrusel__cabeza">
          <div>
            <h2>Lo más vendido</h2>
            <p className="tenue">Las prendas que más se llevan las familias. Tocá una para ver los talles y comprarla.</p>
          </div>
          <div className="carrusel__flechas">
            <button onClick={() => mover(-1)} disabled={pos.inicio} aria-label="Ver prendas anteriores">‹</button>
            <button onClick={() => mover(1)} disabled={pos.fin} aria-label="Ver más prendas">›</button>
          </div>
        </div>
      </div>
      <div className="carrusel__pista" ref={pista} onScroll={actualizar}>
        {lista.map((p, i) => {
          const c = colegios.find((x) => x.id === p.colegio)
          return (
            <button key={p.id} type="button" className="mini-prenda mini-prenda--btn" onClick={() => setAbierta(p.id)} aria-label={`Ver ${p.nombre}`}>
              <Escenario p={p} color={c?.color}><span className="ranking" aria-label={`Puesto ${i + 1} en ventas`}>N.º {i + 1}</span></Escenario>
              <div className="mini-prenda__cuerpo">
                <span className="mini-prenda__colegio"><span className="punto" style={{ background: c?.color }} />{c?.nombre}</span>
                <b className="mini-prenda__nombre">{p.nombre}</b>
                <span className="mini-prenda__precio">{pesos(p.precio)}</span>
                <span className="mini-prenda__ver">Ver talles</span>
              </div>
            </button>
          )
        })}
      </div>
      {abierta && productos.some((p) => p.id === abierta) && <FichaProducto key={abierta} p={productos.find((p) => p.id === abierta)} onCerrar={cerrar} />}
    </section>
  )
}
