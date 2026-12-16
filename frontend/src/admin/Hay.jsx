import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore, stockTotal } from '../store'
import { Icono, Explicacion } from './Ayuda'

const corto = (t) => t.split(' ')[0]

// Estado de un talle: sin stock, poco (en el mínimo o menos) o bien
const estado = (s, min) => (s === 0 ? 'cero' : s <= min ? 'poco' : 'bien')

function Prenda({ p }) {
  const total = stockTotal(p)
  return (
    <li className="hay-prenda">
      <div className="hay-prenda__cab">
        <h3>{p.nombre}</h3>
        <span className={'hay-prenda__total' + (total === 0 ? ' rojo' : '')}>{total === 0 ? 'Sin stock' : `${total} en total`}</span>
      </div>
      <ul className="hay-talles">
        {Object.entries(p.talles).map(([t, s]) => (
          <li key={t} className={'hay-talle hay-talle--' + estado(s, p.stockMin)}>
            <span className="hay-talle__t">Talle {corto(t)}</span>
            <b className="hay-talle__n">{s}</b>
          </li>
        ))}
      </ul>
    </li>
  )
}

// Pantalla de solo lectura: todo lo que hay cargado en la tienda online, colegio por colegio
export default function Hay() {
  const { productos, colegios } = useStore()
  const [col, setCol] = useState('todos')
  const [buscar, setBuscar] = useState('')

  const q = buscar.trim().toLowerCase()
  const visibles = productos.filter((p) => (col === 'todos' || p.colegio === col) && (!q || p.nombre.toLowerCase().includes(q)))
  const grupos = colegios
    .map((c) => ({ c, prendas: visibles.filter((p) => p.colegio === c.id) }))
    .filter((g) => g.prendas.length)

  const unidades = visibles.reduce((a, p) => a + stockTotal(p), 0)
  const sinStock = visibles.reduce((a, p) => a + Object.values(p.talles).filter((s) => s === 0).length, 0)
  const pocos = visibles.reduce((a, p) => a + Object.values(p.talles).filter((s) => s > 0 && s <= p.stockMin).length, 0)

  return (
    <div className="hay">
      <div className="admin__cabeza">
        <h1>Lo que hay en la tienda online</h1>
        <div className="hay__botones no-imprimir">
          <button className="btn btn--negro btn--grande" onClick={() => window.print()}><Icono n="imprimir" /> Imprimir</button>
          <Link className="btn btn--verde btn--grande" to="/admin/stock"><Icono n="mas" /> Cargar mercadería</Link>
        </div>
      </div>
      <Explicacion>
        Acá ves <b>cuántas prendas quedan</b> para vender por internet, talle por talle. Solo se mira: para sumar, tocá <b>Cargar mercadería</b>.
      </Explicacion>

      <div className="hay__numeros">
        <div className="caja"><b>{unidades.toLocaleString('es-AR')}</b><span>prendas para vender</span></div>
        <div className="caja hay__num--poco"><b>{pocos}</b><span>talles con pocas</span></div>
        <div className="caja hay__num--cero"><b>{sinStock}</b><span>talles sin stock</span></div>
      </div>

      <div className="hay__filtros no-imprimir">
        <div className="elegir-colegio">
          <button className={col === 'todos' ? 'activo' : ''} onClick={() => setCol('todos')} aria-pressed={col === 'todos'}>Todos los colegios</button>
          {colegios.map((c) => (
            <button key={c.id} className={col === c.id ? 'activo' : ''} onClick={() => setCol(c.id)} aria-pressed={col === c.id}>
              <span className="punto" style={{ background: c.color }} /> {c.nombre}
            </button>
          ))}
        </div>
        <label className="buscar-admin">
          <Icono n="lupa" />
          <input type="search" placeholder="Buscar prenda (ej.: chomba)" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
        </label>
      </div>

      <p className="leyenda hay__leyenda">
        <span className="hay-muestra hay-talle--bien" /> Hay
        <span className="hay-muestra hay-talle--poco" /> Quedan pocas
        <span className="hay-muestra hay-talle--cero" /> No hay (en la tienda sale «Sin stock»)
      </p>

      {!grupos.length && <p className="vacio-admin">No hay prendas que coincidan.</p>}
      {grupos.map(({ c, prendas }) => (
        <section key={c.id} className="bloque-admin hay-colegio">
          <h2><span className="punto" style={{ background: c.color, width: 16, height: 16 }} /> {c.nombre}
            <span className="tenue hay-colegio__total">{prendas.reduce((a, p) => a + stockTotal(p), 0).toLocaleString('es-AR')} prendas</span>
          </h2>
          <ul className="hay-prendas">
            {prendas.map((p) => <Prenda key={p.id} p={p} />)}
          </ul>
        </section>
      ))}
    </div>
  )
}
