import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore, pesos } from '../store'
import { TIPOS, paraDe } from '../data/seed'
import Prenda from '../components/Prenda'
import { Logo } from '../components/Header'
import './nuevo.css'

// Versión de prueba: "decinos el colegio y la edad, el uniforme lo armamos nosotros".
// La página toma los colores del colegio elegido y sugiere el talle de cada prenda según la edad.

const GRUPOS = [['varones', 'Varones'], ['mujeres', 'Mujeres'], ['jardin', 'Jardín']]
const esDe = (p, g) => { const x = paraDe(p); return x === g || (x === 'unisex' && g !== 'jardin') }
const corto = (t) => t.split(' ')[0]
const GIROS = [-4, 3, -2, 5, -3, 2, -5, 4]

// Talle sugerido según la edad, salteando los que no tienen stock
export function sugerirTalle(p, edad) {
  const lista = Object.keys(p.talles)
  if (!lista.length) return null
  let ideal
  if (p.tipo === 'medias') {
    ideal = lista[Math.min(lista.length - 1, edad <= 7 ? 0 : edad <= 10 ? 1 : edad <= 13 ? 2 : 3)]
  } else {
    const nums = lista.filter((t) => /^\d/.test(t))
    const letras = lista.filter((t) => !/^\d/.test(t))
    if (edad >= 15 && letras.length) ideal = edad >= 17 && letras.includes('M') ? 'M' : letras.includes('S') ? 'S' : letras[0]
    else ideal = nums.find((t) => Number(t) >= edad) || nums[nums.length - 1] || letras[0]
  }
  const i = lista.indexOf(ideal)
  const orden = [...lista.slice(i), ...lista.slice(0, i).reverse()]
  return orden.find((t) => p.talles[t] > 0) || null
}

function Etiqueta({ c, activa, onElegir }) {
  return (
    <button type="button" className={'nv-tag' + (activa ? ' nv-tag--activa' : '')} style={{ '--c': c.color }} onClick={onElegir} aria-pressed={activa}>
      <span className="nv-tag__nombre">{c.nombre.replace(/^(Colegio|Escuela) (de )?/, '')}</span>
      <span className="nv-tag__nivel">{c.nivel.replaceAll(' · ', ', ')}</span>
    </button>
  )
}

function Hoja({ p, talle, incluida, onTalle, onIncluir, onCerrar }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onCerrar()
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [onCerrar])
  return (
    <div className="nv-hoja-fondo" onClick={onCerrar}>
      <div className="nv-hoja" role="dialog" aria-modal="true" aria-label={p.nombre} onClick={(e) => e.stopPropagation()}>
        <div className="nv-hoja__dibujo"><Prenda tipo={p.tipo} color={p.color} /></div>
        <div className="nv-hoja__info">
          <h3>{p.nombre}</h3>
          <p className="nv-hoja__precio">{pesos(p.precio)}</p>
          <p className="nv-hoja__sub">Elegí el talle</p>
          <div className="nv-talles">
            {Object.entries(p.talles).map(([t, s]) => (
              <button key={t} type="button" disabled={s === 0} className={talle === t ? 'activo' : ''} onClick={() => { onTalle(t); onIncluir(true) }} aria-pressed={talle === t}>
                {corto(t)}
              </button>
            ))}
          </div>
          <div className="nv-hoja__botones">
            {incluida
              ? <button type="button" className="nv-btn nv-btn--linea" onClick={() => { onIncluir(false); onCerrar() }}>No la necesito</button>
              : <button type="button" className="nv-btn nv-btn--linea" onClick={() => onIncluir(true)}>Sumar al uniforme</button>}
            <button type="button" className="nv-btn" onClick={onCerrar}>Listo</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Nuevo() {
  const { colegios, productos, carrito, config, agregar } = useStore()
  const navigate = useNavigate()
  const [colId, setColId] = useState(null)
  const [edad, setEdad] = useState(8)
  const [grupoManual, setGrupoManual] = useState(null)
  const [cambios, setCambios] = useState({}) // productId -> { talle, incluida }
  const [abierta, setAbierta] = useState(null)
  const col = colegios.find((c) => c.id === colId)
  const enCarrito = carrito.reduce((a, i) => a + i.cant, 0)

  const delColegio = useMemo(() => productos.filter((p) => p.colegio === colId), [productos, colId])
  const grupos = GRUPOS.filter(([g]) => delColegio.some((p) => esDe(p, g)))
  const grupoAuto = grupos.some(([g]) => g === 'jardin') && edad <= 5 ? 'jardin' : grupos.find(([g]) => g !== 'jardin')?.[0] || grupos[0]?.[0]
  const grupo = grupoManual && grupos.some(([g]) => g === grupoManual) ? grupoManual : grupoAuto

  // una prenda por tipo viene marcada; las variantes (ej. otra sala de jardín) quedan para sumar
  const mesa = useMemo(() => {
    const vistos = new Set()
    return delColegio.filter((p) => esDe(p, grupo)).map((p) => {
      const porDefecto = !vistos.has(p.tipo); vistos.add(p.tipo)
      const c = cambios[p.id] || {}
      const talle = c.talle && p.talles[c.talle] > 0 ? c.talle : sugerirTalle(p, edad)
      const incluida = (c.incluida ?? porDefecto) && !!talle
      return { p, talle, incluida, manual: !!c.talle }
    })
  }, [delColegio, grupo, cambios, edad])

  const elegidas = mesa.filter((m) => m.incluida)
  const total = elegidas.reduce((a, m) => a + m.p.precio, 0)
  const conDescuento = total * (1 - config.descuentoTransferencia / 100)
  const actual = abierta && mesa.find((m) => m.p.id === abierta)

  function elegirColegio(id) {
    setColId(id); setGrupoManual(null); setCambios({})
    requestAnimationFrame(() => document.getElementById('nv-armado')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }))
  }
  const cambiar = (id, k, v) => setCambios((c) => ({ ...c, [id]: { ...c[id], [k]: v } }))
  function llevar() {
    elegidas.forEach((m) => agregar(m.p.id, m.talle, 1))
    navigate('/carrito')
  }

  return (
    <div className={'nv' + (col ? ' nv--con-colegio' : '')} style={col ? { '--col': col.color } : undefined}>
      <header className="nv-barra">
        <Link to="/nuevo" className="nv-barra__logo" aria-label="GEM Indumentaria"><Logo /></Link>
        <nav className="nv-barra__links">
          <Link to="/seguimiento">Mi pedido</Link>
          <Link to="/carrito" className="nv-barra__carrito">Carrito{enCarrito > 0 && <span>{enCarrito}</span>}</Link>
        </nav>
      </header>

      <section className="nv-portada">
        <h1 className="nv-titulo">
          <span>Decinos el colegio</span>
          <span>y la edad.</span>
          <span className="nv-titulo__fina">El uniforme lo armamos nosotros.</span>
        </h1>
        <p className="nv-bajada">Uniformes de fábrica propia en Banda del Río Salí, desde hace más de 20 años. Pagás online y lo retirás en Belgrano 93 o te lo llevamos.</p>

        <div className="nv-colegios" role="group" aria-label="¿A qué colegio va?">
          <p className="nv-pregunta">¿A qué colegio va?</p>
          <div className="nv-colegios__fila">
            {colegios.map((c) => <Etiqueta key={c.id} c={c} activa={c.id === colId} onElegir={() => elegirColegio(c.id)} />)}
          </div>
        </div>
      </section>

      {col && (
        <section className="nv-armado" id="nv-armado" aria-label={`Uniforme de ${col.nombre}`}>
          <div className="nv-armado__panel">
            <h2 className="nv-armado__colegio">{col.nombre}</h2>

            <div className="nv-edad">
              <p className="nv-pregunta">¿Cuántos años tiene?</p>
              <div className="nv-edad__dial">
                <button type="button" onClick={() => setEdad(Math.max(3, edad - 1))} disabled={edad <= 3} aria-label="Un año menos">−</button>
                <output className="nv-edad__num" key={edad} aria-live="polite">{edad}</output>
                <button type="button" onClick={() => setEdad(Math.min(18, edad + 1))} disabled={edad >= 18} aria-label="Un año más">+</button>
              </div>
              <p className="nv-edad__ayuda">Con la edad te sugerimos el talle de cada prenda. Si lo conocés, tocá la prenda y cambialo.</p>
            </div>

            {grupos.length > 1 && (
              <div className="nv-grupos" role="radiogroup" aria-label="Para quién es">
                {grupos.map(([g, t]) => (
                  <button key={g} type="button" role="radio" aria-checked={grupo === g} className={grupo === g ? 'activo' : ''} onClick={() => { setGrupoManual(g); setCambios({}) }}>{t}</button>
                ))}
              </div>
            )}
          </div>

          <div className="nv-mesa" key={col.id + grupo}>
            {mesa.map((m, i) => (
              <button
                key={m.p.id} type="button"
                className={'nv-prenda' + (m.incluida ? '' : ' nv-prenda--fuera') + (!m.talle ? ' nv-prenda--sin' : '')}
                style={{ '--giro': `${GIROS[i % GIROS.length]}deg`, '--i': i }}
                onClick={() => m.talle && setAbierta(m.p.id)}
                aria-label={`${m.p.nombre}${m.talle ? `, talle ${corto(m.talle)}` : ', sin stock'}${m.incluida ? ', en el uniforme' : ', fuera del uniforme'}`}
              >
                <span className="nv-prenda__dibujo"><Prenda tipo={m.p.tipo} color={m.p.color} /></span>
                <span className="nv-prenda__tag" key={m.talle}>
                  {m.talle ? <>Talle <b>{corto(m.talle)}</b></> : 'Sin stock'}
                </span>
                <span className="nv-prenda__nombre">{TIPOS[m.p.tipo]}</span>
                <span className="nv-prenda__precio">{m.incluida ? pesos(m.p.precio) : m.talle ? 'Tocá para sumar' : ''}</span>
              </button>
            ))}
            {!mesa.length && <p className="nv-vacio">Todavía no hay prendas cargadas para este colegio. Consultanos en el local de Belgrano 93.</p>}
          </div>
        </section>
      )}

      {col && (
        <div className="nv-kit" role="region" aria-label="Tu uniforme">
          <div className="nv-kit__texto">
            <b>{elegidas.length} {elegidas.length === 1 ? 'prenda' : 'prendas'} por {pesos(total)}</b>
            <span>{pesos(conDescuento)} pagando con dinero en Mercado Pago</span>
          </div>
          <button type="button" className="nv-btn nv-btn--grande" disabled={!elegidas.length} onClick={llevar}>Agregar al carrito</button>
        </div>
      )}

      <footer className="nv-pie">
        <p><b>GEM Indumentaria SS</b>, Belgrano 93, Banda del Río Salí.</p>
        <p>Lunes a viernes de 9 a 13 y de 17 a 21 hs. Sábados de 9 a 13 hs.</p>
        <p>Versión de prueba con colegios, prendas y precios de ejemplo. <Link to="/">Ver la versión anterior</Link></p>
      </footer>

      {actual && (
        <Hoja
          p={actual.p} talle={actual.talle} incluida={actual.incluida}
          onTalle={(t) => cambiar(actual.p.id, 'talle', t)}
          onIncluir={(v) => cambiar(actual.p.id, 'incluida', v)}
          onCerrar={() => setAbierta(null)}
        />
      )}
    </div>
  )
}
