import { useState } from 'react'
import { useStore, pesos } from '../store'

const PERIODOS = [
  ['hoy', 'Hoy', 1],
  ['7', 'Últimos 7 días', 7],
  ['30', 'Últimos 30 días', 30],
]

const inicioDelDia = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x }
const DIA = 86400e3

function totales(pedidos) {
  const prendas = pedidos.reduce((a, p) => a + p.items.reduce((b, i) => b + i.cant, 0), 0)
  const ventas = pedidos.reduce((a, p) => a + p.total, 0)
  return { ventas, cant: pedidos.length, prendas, promedio: pedidos.length ? ventas / pedidos.length : 0 }
}

function Variacion({ actual, anterior, etiqueta }) {
  if (!anterior) return <small className="variacion">{etiqueta}: sin datos</small>
  const v = Math.round(((actual - anterior) / anterior) * 100)
  return <small className={'variacion ' + (v >= 0 ? 'variacion--sube' : 'variacion--baja')}>{v >= 0 ? '▲' : '▼'} {Math.abs(v)}% vs. {etiqueta}</small>
}

// Barras horizontales con el valor escrito al final (ranking)
function Ranking({ filas, formato = (v) => v }) {
  const max = Math.max(1, ...filas.map((f) => f.valor))
  return (
    <ol className="top-lista">
      {filas.map((f) => (
        <li key={f.nombre}>
          <div className="top-lista__texto"><span>{f.nombre}</span>{f.detalle && <small>{f.detalle}</small>}</div>
          <div className="top-lista__barra"><span style={{ width: `${(f.valor / max) * 100}%` }} /></div>
          <b>{formato(f.valor)}</b>
        </li>
      ))}
      {!filas.length && <li className="tenue">Sin ventas en este período.</li>}
    </ol>
  )
}

export default function Resumen() {
  const { pedidos } = useStore()
  const [periodo, setPeriodo] = useState('7')
  const [verTabla, setVerTabla] = useState(false)
  const dias = PERIODOS.find(([k]) => k === periodo)[2]
  const validos = pedidos.filter((p) => p.estado !== 'cancelado')

  const hoy0 = inicioDelDia(new Date()).getTime()
  const desde = hoy0 - (dias - 1) * DIA
  const desdeAnterior = desde - dias * DIA
  const enRango = (p, a, b) => { const t = new Date(p.fecha).getTime(); return t >= a && t < b }
  const actual = validos.filter((p) => enRango(p, desde, hoy0 + DIA))
  const anterior = validos.filter((p) => enRango(p, desdeAnterior, desde))
  const A = totales(actual)
  const B = totales(anterior)
  const etiquetaAnterior = dias === 1 ? 'ayer' : `los ${dias} días anteriores`

  // ventas por día: siempre los últimos 30 días, para ver la tendencia
  const porDia = Array.from({ length: 30 }, (_, i) => {
    const d0 = hoy0 - (29 - i) * DIA
    const del = validos.filter((p) => enRango(p, d0, d0 + DIA))
    return { fecha: new Date(d0), ventas: del.reduce((a, p) => a + p.total, 0), cant: del.length }
  })
  const maxDia = Math.max(1, ...porDia.map((d) => d.ventas))

  // por colegio y por prenda + talle, dentro del período elegido
  const colegios = {}
  const prendas = {}
  const talles = {}
  actual.forEach((p) => p.items.forEach((i) => {
    colegios[i.colegio] = (colegios[i.colegio] || 0) + i.precio * i.cant
    const k = `${i.nombre}|${i.colegio}`
    prendas[k] = (prendas[k] || 0) + i.cant
    const t = i.talle.split(' ')[0]
    talles[t] = (talles[t] || 0) + i.cant
  }))
  const topColegios = Object.entries(colegios).sort((a, b) => b[1] - a[1]).map(([nombre, valor]) => ({ nombre, valor }))
  const topPrendas = Object.entries(prendas).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, valor]) => {
    const [nombre, colegio] = k.split('|')
    return { nombre, detalle: colegio, valor }
  })
  const topTalles = Object.entries(talles).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t, valor]) => ({ nombre: `Talle ${t}`, valor }))

  const diaCorto = (d) => d.toLocaleDateString('es-AR', { day: 'numeric', month: 'numeric' })

  return (
    <>
      <div className="admin__cabeza">
        <h1>Ventas</h1>
        <div className="filtros filtros--sin-margen" role="tablist" aria-label="Período">
          {PERIODOS.map(([k, t]) => (
            <button key={k} role="tab" aria-selected={periodo === k} className={'filtro' + (periodo === k ? ' filtro--activo' : '')} onClick={() => setPeriodo(k)}>{t}</button>
          ))}
        </div>
      </div>

      <p className="frase-ventas">
        {dias === 1 ? 'Hoy' : `En los últimos ${dias} días`} vendiste <b>{pesos(A.ventas)}</b> en <b>{A.cant} {A.cant === 1 ? 'pedido' : 'pedidos'}</b> ({A.prendas} {A.prendas === 1 ? 'prenda' : 'prendas'}).
      </p>

      <div className="indicadores">
        <div className="caja"><span>Vendido</span><b>{pesos(A.ventas)}</b><Variacion actual={A.ventas} anterior={B.ventas} etiqueta={etiquetaAnterior} /></div>
        <div className="caja"><span>Pedidos</span><b>{A.cant}</b><Variacion actual={A.cant} anterior={B.cant} etiqueta={etiquetaAnterior} /></div>
        <div className="caja"><span>Prendas vendidas</span><b>{A.prendas}</b><Variacion actual={A.prendas} anterior={B.prendas} etiqueta={etiquetaAnterior} /></div>
        <div className="caja"><span>Promedio por pedido</span><b>{pesos(A.promedio)}</b></div>
      </div>

      <div className="caja">
        <div className="caja__fila">
          <h2 className="caja__titulo">Ventas por día, últimos 30 días</h2>
          <button className="link" onClick={() => setVerTabla(!verTabla)}>{verTabla ? 'Ver gráfico' : 'Ver como tabla'}</button>
        </div>
        {!verTabla ? (
          <div className="grafico" role="img" aria-label="Gráfico de barras de ventas por día">
            <div className="grafico__ejes">
              <span>{pesos(maxDia)}</span>
              <span>{pesos(maxDia / 2)}</span>
              <span>$0</span>
            </div>
            <div className="grafico__barras">
              {porDia.map((d, i) => (
                <div key={i} className={'grafico__col' + (i === 29 ? ' grafico__col--hoy' : '')} tabIndex={0} aria-label={`${diaCorto(d.fecha)}: ${pesos(d.ventas)}, ${d.cant} pedidos`}>
                  <span className="grafico__barra" style={{ height: `${(d.ventas / maxDia) * 100}%` }} />
                  <span className="grafico__tip"><b>{d.fecha.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' })}</b>{pesos(d.ventas)}<br />{d.cant} {d.cant === 1 ? 'pedido' : 'pedidos'}</span>
                  {(i % 5 === 4 || i === 29) && <span className="grafico__fecha">{i === 29 ? 'Hoy' : diaCorto(d.fecha)}</span>}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="tabla-scroll">
            <table className="tabla">
              <thead><tr><th>Día</th><th className="der">Pedidos</th><th className="der">Vendido</th></tr></thead>
              <tbody>
                {[...porDia].reverse().map((d, i) => (
                  <tr key={i}><td>{d.fecha.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}</td><td className="der">{d.cant}</td><td className="der">{pesos(d.ventas)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="resumen-grid">
        <div className="caja">
          <h2 className="caja__titulo">Prendas más vendidas</h2>
          <p className="tenue chico">Unidades, {PERIODOS.find(([k]) => k === periodo)[1].toLowerCase()}</p>
          <Ranking filas={topPrendas} formato={(v) => `${v} u.`} />
        </div>
        <div className="caja">
          <h2 className="caja__titulo">Talles que más salen</h2>
          <p className="tenue chico">Unidades de todas las prendas</p>
          <Ranking filas={topTalles} formato={(v) => `${v} u.`} />
        </div>
        <div className="caja resumen-grid__ancho">
          <h2 className="caja__titulo">Ventas por colegio</h2>
          <Ranking filas={topColegios} formato={pesos} />
        </div>
      </div>
    </>
  )
}
