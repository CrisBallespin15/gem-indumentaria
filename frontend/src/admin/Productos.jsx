import { useState } from 'react'
import { useStore, pesos, stockTotal } from '../store'
import { TIPOS, TALLES_NINO, TALLES_ADULTO, TALLES_MEDIAS, PARA, paraDe } from '../data/seed'
import Prenda from '../components/Prenda'

// Achica la foto antes de guardarla para no llenar el almacenamiento
function leerImagen(file) {
  return new Promise((ok) => {
    const img = new Image()
    img.onload = () => {
      const lado = 600
      const k = Math.min(1, lado / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = img.width * k
      c.height = img.height * k
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      ok(c.toDataURL('image/jpeg', 0.8))
    }
    img.src = URL.createObjectURL(file)
  })
}

function EditorProducto({ inicial, colegioId, onCerrar }) {
  const { guardarProducto } = useStore()
  const [p, setP] = useState(
    inicial ? { ...inicial, para: paraDe(inicial) } : { colegio: colegioId, tipo: 'chomba', para: 'unisex', nombre: '', precio: '', color: '#ffffff', imagen: null, stockMin: 10, talles: {} },
  )
  const [nuevoTalle, setNuevoTalle] = useState('')
  const listaBase = p.tipo === 'medias' ? TALLES_MEDIAS : [...TALLES_NINO, ...TALLES_ADULTO]
  const todos = [...new Set([...listaBase, ...Object.keys(p.talles)])]
  const set = (k, v) => setP({ ...p, [k]: v })

  function toggleTalle(t) {
    const talles = { ...p.talles }
    if (t in talles) delete talles[t]
    else talles[t] = 0
    set('talles', talles)
  }

  function guardar(e) {
    e.preventDefault()
    if (!p.nombre.trim() || !Number(p.precio) || !Object.keys(p.talles).length) return
    // mantener el orden de talles
    const orden = todos.filter((t) => t in p.talles)
    const talles = Object.fromEntries(orden.map((t) => [t, Number(p.talles[t]) || 0]))
    guardarProducto({ ...p, precio: Number(p.precio), stockMin: Number(p.stockMin) || 0, talles })
    onCerrar()
  }

  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <form className="modal modal--ancho" onClick={(e) => e.stopPropagation()} onSubmit={guardar}>
        <button type="button" className="modal__cerrar" onClick={onCerrar} aria-label="Cerrar">×</button>
        <h3>{inicial ? 'Editar producto' : 'Nuevo producto'}</h3>
        <div className="editor">
          <div className="editor__img">
            {p.imagen ? <img src={p.imagen} alt="" /> : <Prenda tipo={p.tipo} color={p.color} />}
            <label className="btn btn--borde btn--chico">
              {p.imagen ? 'Cambiar foto' : 'Subir foto'}
              <input type="file" accept="image/*" hidden onChange={async (e) => e.target.files[0] && set('imagen', await leerImagen(e.target.files[0]))} />
            </label>
            {p.imagen && <button type="button" className="link chico" onClick={() => set('imagen', null)}>Quitar foto</button>}
          </div>
          <div className="campos">
            <label>Tipo de prenda
              <select value={p.tipo} onChange={(e) => set('tipo', e.target.value)}>
                {Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label>Para quién es
              <select value={p.para} onChange={(e) => set('para', e.target.value)}>
                {Object.entries(PARA).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label>Nombre<input value={p.nombre} onChange={(e) => set('nombre', e.target.value)} placeholder="Ej: Chomba blanca con escudo" required /></label>
            <div className="campos campos--2">
              <label>Precio de lista<input type="number" min="0" value={p.precio} onChange={(e) => set('precio', e.target.value)} required /></label>
              <label>Color (dibujo)<input type="color" value={p.color} onChange={(e) => set('color', e.target.value)} /></label>
            </div>
            <label>Avisar cuando un talle baje de
              <input type="number" min="0" value={p.stockMin} onChange={(e) => set('stockMin', e.target.value)} />
            </label>
          </div>
        </div>

        <h4>Talles y stock para la tienda online</h4>
        <div className="talles-editor">
          {todos.map((t) => (
            <div key={t} className={'talle-ed' + (t in p.talles ? ' talle-ed--on' : '')}>
              <label><input type="checkbox" checked={t in p.talles} onChange={() => toggleTalle(t)} /> {t.split(' ')[0]}</label>
              {t in p.talles && (
                <input type="number" min="0" value={p.talles[t]} onChange={(e) => set('talles', { ...p.talles, [t]: e.target.value })} aria-label={`Stock talle ${t}`} />
              )}
            </div>
          ))}
          <div className="talle-ed talle-ed--nuevo">
            <input placeholder="Otro talle" value={nuevoTalle} onChange={(e) => setNuevoTalle(e.target.value)} />
            <button type="button" className="btn btn--borde btn--chico" onClick={() => { if (nuevoTalle.trim()) { set('talles', { ...p.talles, [nuevoTalle.trim().toUpperCase()]: 0 }); setNuevoTalle('') } }}>Agregar</button>
          </div>
        </div>
        <div className="botones-fila">
          <button className="btn btn--rojo">Guardar</button>
          <button type="button" className="btn btn--borde" onClick={onCerrar}>Cancelar</button>
        </div>
      </form>
    </div>
  )
}

function EditorColegio({ inicial, onCerrar }) {
  const { guardarColegio } = useStore()
  const [c, setC] = useState(inicial || { nombre: '', nivel: '', localidad: 'Banda del Río Salí', color: '#1f3a8a' })
  const set = (k) => (e) => setC({ ...c, [k]: e.target.value })
  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (c.nombre.trim()) { guardarColegio(c); onCerrar() } }}>
        <button type="button" className="modal__cerrar" onClick={onCerrar} aria-label="Cerrar">×</button>
        <h3>{inicial ? 'Editar colegio' : 'Nuevo colegio'}</h3>
        <div className="campos">
          <label>Nombre<input value={c.nombre} onChange={set('nombre')} placeholder="Ej: Escuela Laure" required /></label>
          <label>Niveles<input value={c.nivel} onChange={set('nivel')} placeholder="Ej: Primario · Secundario" /></label>
          <label>Localidad<input value={c.localidad} onChange={set('localidad')} /></label>
          <label>Color del colegio<input type="color" value={c.color} onChange={set('color')} /></label>
        </div>
        <div className="botones-fila">
          <button className="btn btn--rojo">Guardar</button>
          <button type="button" className="btn btn--borde" onClick={onCerrar}>Cancelar</button>
        </div>
      </form>
    </div>
  )
}

export default function Productos() {
  const { colegios, productos, borrarProducto, borrarColegio } = useStore()
  const [sel, setSel] = useState(colegios[0]?.id)
  const [editP, setEditP] = useState(null) // producto | 'nuevo'
  const [editC, setEditC] = useState(null) // colegio | 'nuevo'
  const col = colegios.find((c) => c.id === sel)
  const lista = productos.filter((p) => p.colegio === sel)

  return (
    <>
      <div className="admin__cabeza">
        <h1>Colegios y productos</h1>
        <button className="btn btn--negro" onClick={() => setEditC('nuevo')}>+ Agregar colegio</button>
      </div>

      <div className="productos-admin">
        <div className="caja sin-padding lista-colegios">
          {colegios.map((c) => (
            <button key={c.id} className={'lista-colegios__item' + (c.id === sel ? ' activo' : '')} onClick={() => setSel(c.id)}>
              <span className="punto" style={{ background: c.color }} />
              <span>{c.nombre}</span>
              <small>{productos.filter((p) => p.colegio === c.id).length}</small>
            </button>
          ))}
        </div>

        {col && (
          <div>
            <div className="caja cabeza-col">
              <div>
                <h2>{col.nombre}</h2>
                <p className="tenue">{col.nivel} · {col.localidad}</p>
              </div>
              <div className="botones-fila">
                <button className="btn btn--rojo" onClick={() => setEditP('nuevo')}>+ Agregar prenda</button>
                <button className="btn btn--borde" onClick={() => setEditC(col)}>Editar colegio</button>
                <button className="link rojo" onClick={() => { if (confirm(`¿Borrar ${col.nombre} y todas sus prendas?`)) { borrarColegio(col.id); setSel(colegios.find((c) => c.id !== col.id)?.id) } }}>Borrar</button>
              </div>
            </div>

            <div className="caja sin-padding">
              <table className="tabla tabla--admin">
                <thead><tr><th></th><th>Prenda</th><th className="der">Precio</th><th>Stock por talle</th><th className="der">Total</th><th></th></tr></thead>
                <tbody>
                  {lista.map((p) => (
                    <tr key={p.id}>
                      <td className="mini">{p.imagen ? <img src={p.imagen} alt="" /> : <Prenda tipo={p.tipo} color={p.color} />}</td>
                      <td><b>{p.nombre}</b><br /><span className="tenue chico">{TIPOS[p.tipo]} · {PARA[paraDe(p)]}</span></td>
                      <td className="der">{pesos(p.precio)}</td>
                      <td>
                        <div className="chips">
                          {Object.entries(p.talles).map(([t, s]) => (
                            <span key={t} className={'chip' + (s === 0 ? ' chip--cero' : s <= p.stockMin ? ' chip--bajo' : '')}>{t.split(' ')[0]}: {s}</span>
                          ))}
                        </div>
                      </td>
                      <td className="der">{stockTotal(p)}</td>
                      <td className="der nowrap">
                        <button className="link" onClick={() => setEditP(p)}>Editar</button>{' · '}
                        <button className="link rojo" onClick={() => { if (confirm(`¿Borrar "${p.nombre}"?`)) borrarProducto(p.id) }}>Borrar</button>
                      </td>
                    </tr>
                  ))}
                  {!lista.length && <tr><td colSpan={6} className="tenue centro">Este colegio todavía no tiene prendas.</td></tr>}
                </tbody>
              </table>
            </div>
            <p className="tenue chico">Rojo: sin stock · Amarillo: por debajo del mínimo.</p>
          </div>
        )}
      </div>

      {editP && <EditorProducto inicial={editP === 'nuevo' ? null : editP} colegioId={sel} onCerrar={() => setEditP(null)} />}
      {editC && <EditorColegio inicial={editC === 'nuevo' ? null : editC} onCerrar={() => setEditC(null)} />}
    </>
  )
}
