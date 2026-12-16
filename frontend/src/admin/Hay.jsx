import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore, stockTotal } from '../store'
import { Icono } from './Ayuda'

const corto = (t) => t.split(' ')[0]
const num = (n) => n.toLocaleString('es-AR')

// Saca acentos y mayúsculas para que "educacion" encuentre "Educación"
const limpiar = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

// Estado de un talle: sin stock, pocas (en el mínimo o menos) o bien
const estado = (s, min) => (s === 0 ? 'cero' : s <= min ? 'poco' : 'bien')
const PALABRA = { cero: 'No hay', poco: 'Pocas', bien: 'Hay' }

function Prenda({ p, talles, faltan = [] }) {
  const total = stockTotal(p)
  return (
    <li className="hay-prenda">
      <div className="hay-prenda__cab">
        <h3>{p.nombre}</h3>
        <span className={'hay-prenda__total' + (total === 0 ? ' rojo' : '')}>
          {total === 0 ? 'No queda ninguna' : <>Total: <b>{num(total)}</b></>}
        </span>
      </div>
      {faltan.length > 0 && (
        <p className="hay-prenda__no">Esta prenda no viene en talle <b>{faltan.map((w) => w.toUpperCase()).join(' ni ')}</b>.</p>
      )}
      {talles.length > 0 && <ul className="hay-talles">
        {talles.map(([t, s]) => {
          const e = estado(s, p.stockMin)
          return (
            <li key={t} className={'hay-talle hay-talle--' + e}>
              <span className="hay-talle__t">Talle <b>{corto(t)}</b></span>
              <b className="hay-talle__n">{s}</b>
              <span className="hay-talle__e">{PALABRA[e]}</span>
            </li>
          )
        })}
      </ul>}
    </li>
  )
}

// Pantalla de solo lectura: lo que hay cargado en la tienda online
export default function Hay() {
  const { productos, colegios } = useStore()
  const [col, setCol] = useState('todos')
  const [buscar, setBuscar] = useState('')
  const caja = useRef(null)

  // Cada palabra tiene que aparecer en la prenda o el colegio; si una palabra es un talle, muestra solo ese talle
  const palabras = limpiar(buscar).split(/\s+/).filter(Boolean)
  const nombreCol = (id) => colegios.find((c) => c.id === id)?.nombre || ''

  // Palabras que son un talle de alguna prenda (10, 12, S, XL…)
  const tallesConocidos = new Set(productos.flatMap((p) => Object.keys(p.talles).map((t) => limpiar(corto(t)))))

  const encontradas = productos
    .filter((p) => col === 'todos' || p.colegio === col)
    .map((p) => {
      const tallesP = Object.entries(p.talles)
      const texto = limpiar(p.nombre + ' ' + nombreCol(p.colegio))
      const deTalle = palabras.filter((w) => tallesConocidos.has(w) && !texto.includes(w))
      const deTexto = palabras.filter((w) => !deTalle.includes(w))
      if (!deTexto.every((w) => texto.includes(w))) return null
      if (!deTalle.length) return { p, talles: tallesP }
      const talles = tallesP.filter(([t]) => deTalle.includes(limpiar(corto(t))))
      return { p, talles, faltan: deTalle.filter((w) => !talles.some(([t]) => limpiar(corto(t)) === w)) }
    })
    .filter(Boolean)
  // Si alguna prenda tiene el talle buscado, se esconden las que no lo tienen
  const conTalle = encontradas.filter((r) => !r.faltan?.length)
  const resultados = conTalle.length ? conTalle : encontradas

  const grupos = colegios
    .map((c) => ({ c, items: resultados.filter((r) => r.p.colegio === c.id) }))
    .filter((g) => g.items.length)

  const todos = productos.filter((p) => col === 'todos' || p.colegio === col)
  const unidades = todos.reduce((a, p) => a + stockTotal(p), 0)
  const sinStock = todos.reduce((a, p) => a + Object.values(p.talles).filter((s) => s === 0).length, 0)
  const pocos = todos.reduce((a, p) => a + Object.values(p.talles).filter((s) => s > 0 && s <= p.stockMin).length, 0)
  const filtrando = palabras.length > 0

  return (
    <div className="hay">
      <div className="admin__cabeza">
        <h1>Lo que hay para vender por internet</h1>
        <div className="hay__botones no-imprimir">
          <button className="btn btn--negro btn--grande" onClick={() => window.print()}><Icono n="imprimir" size={28} /> Imprimir</button>
          <Link className="btn btn--verde btn--grande" to="/admin/stock"><Icono n="mas" size={28} /> Cargar mercadería</Link>
        </div>
      </div>

      <div className="hay-buscador no-imprimir">
        <label htmlFor="hay-buscar" className="hay-buscador__titulo">¿Qué prenda querés ver?</label>
        <div className="hay-buscador__caja">
          <Icono n="lupa" size={34} />
          <input
            id="hay-buscar" ref={caja} type="search" autoComplete="off"
            placeholder="Escribí, por ejemplo: chomba 10"
            value={buscar} onChange={(e) => setBuscar(e.target.value)}
          />
          {buscar && (
            <button className="hay-buscador__borrar" onClick={() => { setBuscar(''); caja.current?.focus() }}>
              <Icono n="cruz" size={26} /> <span className="hay-buscador__borrar-txt">Borrar</span>
            </button>
          )}
        </div>
        <p className="hay-buscador__ayuda">Podés escribir la prenda, el colegio o el talle. Ejemplos: <b>pantalón</b>, <b>chomba comercio</b>, <b>campera 12</b>.</p>
      </div>

      <div className="hay__filtros no-imprimir">
        <p className="hay__subtitulo">O tocá un colegio:</p>
        <div className="elegir-colegio hay-colegios">
          <button className={col === 'todos' ? 'activo' : ''} onClick={() => setCol('todos')} aria-pressed={col === 'todos'}>Todos</button>
          {colegios.map((c) => (
            <button key={c.id} className={col === c.id ? 'activo' : ''} onClick={() => setCol(c.id)} aria-pressed={col === c.id}>
              <span className="punto" style={{ background: c.color }} /> {c.nombre}
            </button>
          ))}
        </div>
      </div>

      {!filtrando && (
        <div className="hay__numeros">
          <div className="caja"><b>{num(unidades)}</b><span>prendas para vender</span></div>
          <div className="caja hay__num--poco"><b>{pocos}</b><span>talles con pocas</span></div>
          <div className="caja hay__num--cero"><b>{sinStock}</b><span>talles que no hay</span></div>
        </div>
      )}

      {filtrando && (
        <p className="hay__encontrados" role="status">
          {resultados.length
            ? <>Encontramos <b>{resultados.length} {resultados.length === 1 ? 'prenda' : 'prendas'}</b> con «{buscar.trim()}»</>
            : <>No encontramos nada con «{buscar.trim()}». Probá con otra palabra o tocá <b>Borrar</b>.</>}
        </p>
      )}

      {grupos.map(({ c, items }) => (
        <section key={c.id} className="hay-colegio">
          <h2><span className="punto" style={{ background: c.color }} /> {c.nombre}</h2>
          <ul className="hay-prendas">
            {items.map(({ p, talles, faltan }) => <Prenda key={p.id} p={p} talles={talles} faltan={faltan} />)}
          </ul>
        </section>
      ))}
    </div>
  )
}
