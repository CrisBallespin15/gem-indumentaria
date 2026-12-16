import { useEffect } from 'react'
import { useStore } from '../store'

// Hoja A4 para pasar a la fábrica, con lo que Gerardo anotó en «Pedido a la fábrica».
// Se guarda como PDF desde el diálogo de impresión.
export default function Reposicion() {
  const { productos, colegios, pedidoFabrica } = useStore()
  const lista = pedidoFabrica
    .map((i) => {
      const p = productos.find((x) => x.id === i.productId)
      return p && { p, talle: i.talle, stock: p.talles[i.talle] ?? 0, pedir: i.cant, colegio: colegios.find((c) => c.id === p.colegio)?.nombre || '' }
    })
    .filter(Boolean)
  const porColegio = {}
  lista.forEach((f) => { (porColegio[f.colegio] ||= []).push(f) })
  const total = lista.reduce((a, f) => a + f.pedir, 0)
  const hay = lista.length > 0

  useEffect(() => {
    document.title = `Pedido-fabrica-${new Date().toISOString().slice(0, 10)}`
    if (!hay) return
    const t = setTimeout(() => window.print(), 400)
    return () => clearTimeout(t)
  }, [hay])

  return (
    <div className="hoja">
      <div className="no-imprimir tickets__barra">
        <button className="btn btn--negro" onClick={() => window.print()}>Guardar como PDF / Imprimir</button>
        <span className="tenue">En el diálogo de impresión elegí «Guardar como PDF».</span>
      </div>
      <header className="hoja__cab">
        <div>
          <b>GEM INDUMENTARIA</b>
          <h1>Pedido a la fábrica — Tienda online</h1>
        </div>
        <div className="der">
          <p>{new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          <p>{lista.length} talles · {total} prendas</p>
        </div>
      </header>
      {Object.entries(porColegio).map(([col, items]) => (
        <section key={col}>
          <h2>{col}</h2>
          <table className="tabla">
            <thead><tr><th>Prenda</th><th>Talle</th><th className="der">Stock web</th><th className="der">Pedir</th><th>✓</th></tr></thead>
            <tbody>
              {items.map((f) => (
                <tr key={f.p.id + f.talle}>
                  <td>{f.p.nombre}</td>
                  <td><b>{f.talle.split(' ')[0]}</b></td>
                  <td className="der">{f.stock}</td>
                  <td className="der"><b>{f.pedir}</b></td>
                  <td className="casilla"></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
      {!hay && <p>Todavía no anotaste prendas. Armá el pedido en el panel, en «Pedido a la fábrica».</p>}
      <footer className="hoja__pie">Preparado por: ____________________ &nbsp;&nbsp; Entregado el: ____ / ____</footer>
    </div>
  )
}
