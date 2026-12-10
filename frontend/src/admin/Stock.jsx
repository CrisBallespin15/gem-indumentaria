import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'

export function faltantes(productos, colegios) {
  const out = []
  productos.forEach((p) => {
    Object.entries(p.talles).forEach(([t, s]) => {
      if (s <= p.stockMin) {
        const objetivo = p.stockMin * 2
        const sugerido = Math.max(5, Math.ceil((objetivo - s) / 5) * 5)
        out.push({ p, talle: t, stock: s, sugerido, colegio: colegios.find((c) => c.id === p.colegio)?.nombre || '' })
      }
    })
  })
  return out.sort((a, b) => a.stock - b.stock)
}

function Carga({ f }) {
  const { sumarStock } = useStore()
  const [cant, setCant] = useState(f.sugerido)
  return (
    <form className="carga" onSubmit={(e) => { e.preventDefault(); if (Number(cant) > 0) sumarStock(f.p.id, f.talle, Number(cant)) }}>
      <input type="number" min="1" value={cant} onChange={(e) => setCant(e.target.value)} aria-label="Cantidad a cargar" />
      <button className="btn btn--negro btn--chico">Cargar</button>
    </form>
  )
}

export default function Stock() {
  const { productos, colegios } = useStore()
  const lista = faltantes(productos, colegios)
  const sinStock = lista.filter((f) => f.stock === 0).length

  return (
    <>
      <div className="admin__cabeza">
        <h1>Stock y reposición</h1>
        {lista.length > 0 && <Link className="btn btn--rojo" to="/imprimir/reposicion" target="_blank">Generar pedido de reposición (PDF)</Link>}
      </div>

      <p className="nota">
        Este es el stock que se vende <b>en la tienda online</b>, separado del local y de la fábrica.
        Cuando traés prendas de la fábrica, cargalas acá. Cada venta descuenta sola y, cuando un talle baja del mínimo, aparece en esta lista.
      </p>

      <div className="indicadores">
        <div className="caja"><span>Talles para reponer</span><b>{lista.length}</b></div>
        <div className="caja"><span>Talles sin stock</span><b className="rojo">{sinStock}</b></div>
        <div className="caja"><span>Prendas en la web</span><b>{productos.length}</b></div>
      </div>

      <div className="caja sin-padding">
        <table className="tabla tabla--admin">
          <thead><tr><th>Colegio</th><th>Prenda</th><th>Talle</th><th className="der">Stock</th><th className="der">Mínimo</th><th>Cargar desde fábrica</th></tr></thead>
          <tbody>
            {lista.map((f) => (
              <tr key={f.p.id + f.talle}>
                <td>{f.colegio}</td>
                <td>{f.p.nombre}</td>
                <td><b>{f.talle.split(' ')[0]}</b></td>
                <td className="der"><span className={'chip' + (f.stock === 0 ? ' chip--cero' : ' chip--bajo')}>{f.stock}</span></td>
                <td className="der">{f.p.stockMin}</td>
                <td><Carga f={f} /></td>
              </tr>
            ))}
            {!lista.length && <tr><td colSpan={6} className="tenue centro">Todo el stock está por encima del mínimo.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
