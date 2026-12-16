import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { Icono, Explicacion, useAvisos } from './Ayuda'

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

const corto = (t) => t.split(' ')[0]

// Botones − y + grandes con el número en el medio
export function Contador({ valor, onCambiar, min = 0, paso = 1, etiqueta }) {
  const n = Number(valor) || 0
  return (
    <div className="contador-grande" role="group" aria-label={etiqueta}>
      <button type="button" onClick={() => onCambiar(Math.max(min, n - paso))} disabled={n <= min} aria-label="Menos"><Icono n="menos" /></button>
      <input type="number" inputMode="numeric" min={min} value={valor} onChange={(e) => onCambiar(e.target.value === '' ? '' : Math.max(min, Number(e.target.value)))} aria-label={etiqueta} />
      <button type="button" onClick={() => onCambiar(n + paso)} aria-label="Más"><Icono n="mas" /></button>
    </div>
  )
}

// Sumar unidades a un talle, con aviso y Deshacer
function useCargar() {
  const { sumarStock } = useStore()
  const { avisar } = useAvisos()
  return (p, talle, cant) => {
    sumarStock(p.id, talle, cant)
    avisar(`Sumaste ${cant} ${p.nombre}, talle ${corto(talle)}.`, () => sumarStock(p.id, talle, -cant))
  }
}

function Faltante({ f }) {
  const cargar = useCargar()
  const [cant, setCant] = useState(f.sugerido)
  return (
    <article className={'faltante' + (f.stock === 0 ? ' faltante--cero' : '')}>
      <div className="faltante__info">
        <span className="faltante__talle">Talle <b>{corto(f.talle)}</b></span>
        <div>
          <p className="faltante__nombre">{f.p.nombre}</p>
          <p className="tenue">{f.colegio}</p>
          <p className={'faltante__quedan' + (f.stock === 0 ? ' rojo' : '')}>{f.stock === 0 ? 'No queda ninguna' : `Quedan ${f.stock}`} <span className="tenue">(el mínimo es {f.p.stockMin})</span></p>
        </div>
      </div>
      <div className="faltante__carga">
        <span className="faltante__pregunta">¿Cuántas trajiste?</span>
        <Contador valor={cant} onCambiar={setCant} min={1} paso={5} etiqueta={`Cantidad a cargar de talle ${corto(f.talle)}`} />
        <button className="btn btn--verde btn--grande" disabled={!(Number(cant) > 0)} onClick={() => cargar(f.p, f.talle, Number(cant))}><Icono n="mas" /> Cargar</button>
      </div>
    </article>
  )
}

function FilaTalle({ p, talle, stock }) {
  const cargar = useCargar()
  const [cant, setCant] = useState('')
  const bajo = stock <= p.stockMin
  return (
    <li className="fila-talle">
      <span className="fila-talle__talle">Talle <b>{corto(talle)}</b></span>
      <span className={'fila-talle__hay' + (stock === 0 ? ' rojo' : bajo ? ' fila-talle__hay--bajo' : '')}>Hay {stock}</span>
      <Contador valor={cant} onCambiar={setCant} min={0} etiqueta={`Cantidad a sumar de talle ${corto(talle)}`} />
      <button className="btn btn--verde" disabled={!(Number(cant) > 0)} onClick={() => { cargar(p, talle, Number(cant)); setCant('') }}>Sumar</button>
    </li>
  )
}

export default function Stock() {
  const { productos, colegios } = useStore()
  const lista = faltantes(productos, colegios)
  const [col, setCol] = useState(null)
  const prendas = productos.filter((p) => p.colegio === col)

  return (
    <>
      <div className="admin__cabeza">
        <h1>Cargar mercadería</h1>
        <div className="hay__botones">
          <Link className="btn btn--negro btn--grande" to="/admin/hay"><Icono n="ojo" /> Ver todo lo que hay</Link>
          <Link className="btn btn--rojo btn--grande" to="/admin/fabrica"><Icono n="fabrica" /> Armar pedido para la fábrica</Link>
        </div>
      </div>
      <Explicacion>
        Acá está lo que se vende <b>por internet</b> (aparte del local). Cuando traigas prendas de la fábrica, sumalas acá.
        Cada venta se descuenta sola.
      </Explicacion>

      <section className="bloque-admin">
        <h2>Se están acabando <span className="contador contador--amarillo">{lista.length}</span></h2>
        {!lista.length && <p className="vacio-admin">Todo bien: ningún talle está por debajo del mínimo.</p>}
        <div className="faltantes">
          {lista.map((f) => <Faltante key={f.p.id + f.talle} f={f} />)}
        </div>
      </section>

      <section className="bloque-admin">
        <h2>Sumar mercadería de cualquier prenda</h2>
        <p className="paso-txt"><span className="guia__n">1</span> Elegí el colegio</p>
        <div className="elegir-colegio">
          {colegios.map((c) => (
            <button key={c.id} className={col === c.id ? 'activo' : ''} onClick={() => setCol(c.id)} aria-pressed={col === c.id}>
              <span className="punto" style={{ background: c.color }} /> {c.nombre}
            </button>
          ))}
        </div>

        {col && (
          <>
            <p className="paso-txt"><span className="guia__n">2</span> Escribí cuántas trajiste en cada talle y tocá <b>Sumar</b></p>
            {!prendas.length && <p className="vacio-admin">Este colegio todavía no tiene prendas.</p>}
            {prendas.map((p) => (
              <div key={p.id} className="caja carga-prenda">
                <h3>{p.nombre}</h3>
                <ul className="filas-talle">
                  {Object.entries(p.talles).map(([t, s]) => <FilaTalle key={t} p={p} talle={t} stock={s} />)}
                </ul>
              </div>
            ))}
          </>
        )}
      </section>
    </>
  )
}
