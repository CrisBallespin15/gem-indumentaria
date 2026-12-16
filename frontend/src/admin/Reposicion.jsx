import { Fragment, useEffect } from 'react'
import { useStore } from '../store'

const corto = (t) => t.split(' ')[0]

// Hoja A4 para pasar a la fábrica, con lo que Gerardo anotó en «Pedido a la fábrica».
// Se guarda como PDF desde el diálogo de impresión.
export default function Reposicion() {
  const { productos, colegios, pedidoFabrica } = useStore()
  const lista = pedidoFabrica
    .map((i) => {
      const p = productos.find((x) => x.id === i.productId)
      return p && { p, talle: i.talle, pedir: i.cant, colegio: colegios.find((c) => c.id === p.colegio)?.nombre || '' }
    })
    .filter(Boolean)

  const porColegio = {}
  lista.forEach((f) => { (porColegio[f.colegio] ||= []).push(f) })
  Object.values(porColegio).forEach((items) => items.sort((a, b) =>
    a.p.nombre.localeCompare(b.p.nombre) || Object.keys(a.p.talles).indexOf(a.talle) - Object.keys(b.p.talles).indexOf(b.talle)))
  const total = lista.reduce((a, f) => a + f.pedir, 0)
  const hay = lista.length > 0

  const hoy = new Date()
  const iso = hoy.toISOString().slice(0, 10)

  useEffect(() => {
    document.title = `Pedido-fabrica-${iso}`
    if (!hay) return
    const t = setTimeout(() => window.print(), 400)
    return () => clearTimeout(t)
  }, [iso, hay])

  return (
    <div className="hoja pf">
      <div className="no-imprimir tickets__barra">
        <button className="btn btn--negro" onClick={() => window.print()}>Guardar como PDF / Imprimir</button>
        <span className="tenue">En el diálogo de impresión elegí «Guardar como PDF».</span>
      </div>

      <header className="pf__cab">
        <div>
          <p className="pf__marca">GEM Indumentaria · Tienda online</p>
          <h1>Pedido a la fábrica</h1>
        </div>
        <p className="pf__fecha">{hoy.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </header>

      {hay ? (
        <table className="pf__tabla">
          <thead>
            <tr><th>Prenda</th><th className="centro">Talle</th><th className="der">Cantidad</th><th className="centro">Listo</th></tr>
          </thead>
          <tbody>
            {Object.entries(porColegio).map(([col, items]) => (
              <Fragment key={col}>
                <tr className="pf__colegio"><td colSpan={4}>{col}</td></tr>
                {items.map((f) => (
                  <tr key={f.p.id + f.talle}>
                    <td>{f.p.nombre}</td>
                    <td className="centro"><b>{corto(f.talle)}</b></td>
                    <td className="der"><b>{f.pedir}</b></td>
                    <td className="centro"><span className="pf__check" /></td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan={2}>Total</td><td className="der">{total}</td><td /></tr>
          </tfoot>
        </table>
      ) : (
        <p className="pf__vacio">Todavía no anotaste prendas. Armá el pedido en el panel, en «Pedido a la fábrica».</p>
      )}

      <footer className="pf__firmas">
        <div><span />Pidió</div>
        <div><span />Recibió</div>
        <div><span />Fecha de entrega</div>
      </footer>
    </div>
  )
}
