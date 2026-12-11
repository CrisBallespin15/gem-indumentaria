import { useEffect } from 'react'
import { useStore, fechaEntrega, fechaLarga } from '../store'

// Hoja para sacar de la fábrica todo lo de los pedidos pagados, agrupado por colegio, prenda y talle.
export default function Preparacion() {
  const { pedidos, config } = useStore()
  const lista = pedidos.filter((p) => p.estado === 'pagado').sort((a, b) => a.numero - b.numero)

  // colegio -> prenda -> talle -> { cant, pedidos }
  const grupos = {}
  lista.forEach((p) => p.items.forEach((i) => {
    const col = (grupos[i.colegio] ||= {})
    const pr = (col[i.nombre] ||= {})
    const t = i.talle.split(' ')[0]
    const g = (pr[t] ||= { cant: 0, pedidos: [] })
    g.cant += i.cant
    g.pedidos.push(p.numero)
  }))
  const totalPrendas = lista.reduce((a, p) => a + p.items.reduce((b, i) => b + i.cant, 0), 0)
  const envios = lista.filter((p) => p.entrega === 'envio')
  const retiros = lista.filter((p) => p.entrega === 'retiro')

  useEffect(() => {
    document.title = `Preparacion-${new Date().toISOString().slice(0, 10)}`
    const t = setTimeout(() => window.print(), 400)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="hoja">
      <div className="no-imprimir tickets__barra">
        <button className="btn btn--negro" onClick={() => window.print()}>Imprimir / Guardar como PDF</button>
        <span className="tenue">Incluye todos los pedidos pagados que todavía no se prepararon.</span>
      </div>
      <header className="hoja__cab">
        <div>
          <b>GEM INDUMENTARIA</b>
          <h1>Lista de preparación</h1>
        </div>
        <div className="der">
          <p>{new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}, corte de las {config.horaCorte} hs</p>
          <p className="hoja__total">{lista.length} pedidos, {totalPrendas} prendas</p>
          <p>{envios.length} con envío, {retiros.length} para retirar</p>
        </div>
      </header>

      {!lista.length && <p>No hay pedidos pagados pendientes de preparar.</p>}

      <h2 className="hoja__seccion">1. Sacar de la fábrica</h2>
      {Object.entries(grupos).map(([colegio, prendas]) => (
        <section key={colegio}>
          <h3>{colegio}</h3>
          <table className="tabla">
            <thead><tr><th>Prenda</th><th>Talle</th><th className="der">Cantidad</th><th>Pedidos</th><th>✓</th></tr></thead>
            <tbody>
              {Object.entries(prendas).flatMap(([nombre, porTalle]) =>
                Object.entries(porTalle).map(([t, g], i) => (
                  <tr key={nombre + t}>
                    <td>{i === 0 ? nombre : ''}</td>
                    <td><b>{t}</b></td>
                    <td className="der"><b>{g.cant}</b></td>
                    <td className="chico">{[...new Set(g.pedidos)].join(', ')}</td>
                    <td className="casilla"></td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </section>
      ))}

      {lista.length > 0 && (
        <>
          <h2 className="hoja__seccion">2. Armar cada pedido</h2>
          <table className="tabla">
            <thead><tr><th>Pedido</th><th>Cliente</th><th>Entrega</th><th>Prendas</th><th>✓</th></tr></thead>
            <tbody>
              {lista.map((p) => (
                <tr key={p.numero}>
                  <td><b>{p.numero}</b><br /><span className="mono">{p.codigo}</span></td>
                  <td>{p.cliente.nombre}<br /><span className="chico">{p.cliente.celular}</span></td>
                  <td>{p.entrega === 'envio' ? <>Envío<br /><span className="chico">{p.cliente.direccion}, {p.cliente.localidad}</span></> : 'Retira en local'}<br /><span className="chico">{fechaLarga(fechaEntrega(p.fecha, config.horaCorte))}</span></td>
                  <td className="chico">{p.items.map((i) => <div key={i.productId + i.talle}>{i.cant} × {i.nombre}, talle {i.talle.split(' ')[0]}</div>)}</td>
                  <td className="casilla"></td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <footer className="hoja__pie">Preparó: ____________________ &nbsp;&nbsp; Hora: ________</footer>
    </div>
  )
}
