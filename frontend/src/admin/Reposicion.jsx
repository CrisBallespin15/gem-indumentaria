import { Fragment, useEffect } from 'react'
import { useStore } from '../store'
import { faltantes } from './Stock'

const corto = (t) => t.split(' ')[0]

// Hoja A4 para pasar a la fábrica. Se guarda como PDF desde el diálogo de impresión.
export default function Reposicion() {
  const { productos, colegios } = useStore()
  const lista = faltantes(productos, colegios)

  const porColegio = {}
  lista.forEach((f) => { (porColegio[f.colegio] ||= []).push(f) })
  Object.values(porColegio).forEach((items) => items.sort((a, b) =>
    a.p.nombre.localeCompare(b.p.nombre) || Object.keys(a.p.talles).indexOf(a.talle) - Object.keys(b.p.talles).indexOf(b.talle)))
  const total = lista.reduce((a, f) => a + f.sugerido, 0)

  const hoy = new Date()
  const iso = hoy.toISOString().slice(0, 10)

  useEffect(() => {
    document.title = `Pedido-fabrica-${iso}`
    const t = setTimeout(() => window.print(), 400)
    return () => clearTimeout(t)
  }, [iso])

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

      {lista.length ? (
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
                    <td className="der"><b>{f.sugerido}</b></td>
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
        <p className="pf__vacio">No hay talles por debajo del mínimo. No hace falta pedir nada.</p>
      )}

      <footer className="pf__firmas">
        <div><span />Pidió</div>
        <div><span />Recibió</div>
        <div><span />Fecha de entrega</div>
      </footer>
    </div>
  )
}
