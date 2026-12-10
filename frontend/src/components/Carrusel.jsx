import { useCallback, useEffect, useRef, useState } from 'react'
import { useStore, pesos, stockTotal } from '../store'
import { Escenario } from './TarjetaProducto'
import FichaProducto from './FichaProducto'

// Mezcla las prendas para que se alternen los colegios
function intercalar(productos, colegios) {
  const porColegio = colegios.map((c, j) => {
    const l = productos.filter((p) => p.colegio === c.id && stockTotal(p) > 0)
    return l.slice(j % (l.length || 1)).concat(l.slice(0, j % (l.length || 1))) // cada colegio arranca por otra prenda
  })
  const out = []
  for (let i = 0; out.length < 14 && porColegio.some((l) => l[i]); i++) {
    porColegio.forEach((l) => l[i] && out.push(l[i]))
  }
  return out.slice(0, 14)
}

export default function Carrusel() {
  const { productos, colegios } = useStore()
  const pista = useRef(null)
  const [pos, setPos] = useState({ inicio: true, fin: false })
  const [abierta, setAbierta] = useState(null)
  const cerrar = useCallback(() => setAbierta(null), [])
  const lista = intercalar(productos, colegios)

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
    <section className="carrusel" aria-roledescription="carrusel" aria-label="Prendas de todos los colegios">
      <div className="contenedor">
        <div className="carrusel__cabeza">
          <div>
            <h2>Prendas de todos los colegios</h2>
            <p className="tenue">Tocá una prenda para ver los talles y comprarla.</p>
          </div>
          <div className="carrusel__flechas">
            <button onClick={() => mover(-1)} disabled={pos.inicio} aria-label="Ver prendas anteriores">‹</button>
            <button onClick={() => mover(1)} disabled={pos.fin} aria-label="Ver más prendas">›</button>
          </div>
        </div>
      </div>
      <div className="carrusel__pista" ref={pista} onScroll={actualizar}>
        {lista.map((p) => {
          const c = colegios.find((x) => x.id === p.colegio)
          return (
            <button key={p.id} type="button" className="mini-prenda mini-prenda--btn" onClick={() => setAbierta(p.id)} aria-label={`Ver ${p.nombre}`}>
              <Escenario p={p} color={c?.color} />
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
