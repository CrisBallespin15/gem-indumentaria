import { useState } from 'react'
import { useStore, pesos, stockTotal } from '../store'
import { TIPOS, TALLES_NINO, TALLES_ADULTO, TALLES_MEDIAS, PARA, paraDe } from '../data/seed'
import Prenda from '../components/Prenda'
import { Icono, Explicacion, useAvisos } from './Ayuda'
import { Contador } from './Stock'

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
  const { avisar } = useAvisos()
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
    avisar(inicial ? `Guardaste los cambios de "${p.nombre}".` : `Agregaste "${p.nombre}" a la tienda.`)
    onCerrar()
  }

  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <form className="modal modal--ancho" onClick={(e) => e.stopPropagation()} onSubmit={guardar}>
        <button type="button" className="modal__cerrar" onClick={onCerrar} aria-label="Cerrar">×</button>
        <h2 className="modal__titulo">{inicial ? 'Cambiar prenda' : 'Nueva prenda'}</h2>
        <div className="editor">
          <div className="editor__img">
            {p.imagen ? <img src={p.imagen} alt="" /> : <Prenda tipo={p.tipo} color={p.color} />}
            <label className="btn btn--borde">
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
            <label>Nombre de la prenda<input value={p.nombre} onChange={(e) => set('nombre', e.target.value)} placeholder="Ej: Chomba blanca con escudo" required /></label>
            <div className="campos campos--2">
              <label>Precio (con tarjeta)<input type="number" inputMode="numeric" min="0" value={p.precio} onChange={(e) => set('precio', e.target.value)} placeholder="Ej: 24500" required /><small className="tenue">El descuento con dinero en cuenta se calcula solo.</small></label>
              <label>Color del dibujo<small className="tenue">Solo si no tiene foto</small><input type="color" value={p.color} onChange={(e) => set('color', e.target.value)} /></label>
            </div>
            <label>Avisarme cuando de un talle queden menos de
              <Contador valor={p.stockMin} onCambiar={(v) => set('stockMin', v)} min={0} etiqueta="Stock mínimo" />
            </label>
          </div>
        </div>

        <h3 className="editor__sub">Talles: marcá los que tiene y cuántas hay para vender por internet</h3>
        <div className="talles-editor">
          {todos.map((t) => (
            <div key={t} className={'talle-ed' + (t in p.talles ? ' talle-ed--on' : '')}>
              <label><input type="checkbox" checked={t in p.talles} onChange={() => toggleTalle(t)} /> {t.split(' ')[0]}</label>
              {t in p.talles && (
                <Contador valor={p.talles[t]} onCambiar={(v) => set('talles', { ...p.talles, [t]: v })} min={0} etiqueta={`Stock talle ${t}`} />
              )}
            </div>
          ))}
          <div className="talle-ed talle-ed--nuevo">
            <input placeholder="Otro talle" value={nuevoTalle} onChange={(e) => setNuevoTalle(e.target.value)} />
            <button type="button" className="btn btn--borde btn--chico" onClick={() => { if (nuevoTalle.trim()) { set('talles', { ...p.talles, [nuevoTalle.trim().toUpperCase()]: 0 }); setNuevoTalle('') } }}>Agregar</button>
          </div>
        </div>
        {(!p.nombre.trim() || !Number(p.precio) || !Object.keys(p.talles).length) && (
          <p className="nota">Para guardar falta: {[!p.nombre.trim() && 'el nombre', !Number(p.precio) && 'el precio', !Object.keys(p.talles).length && 'marcar al menos un talle'].filter(Boolean).join(', ')}.</p>
        )}
        <div className="botones-fila botones-fila--modal">
          <button type="button" className="btn btn--borde btn--grande" onClick={onCerrar}>Cancelar</button>
          <button className="btn btn--verde btn--grande"><Icono n="check" /> Guardar</button>
        </div>
      </form>
    </div>
  )
}

function EditorColegio({ inicial, onCerrar }) {
  const { guardarColegio } = useStore()
  const { avisar } = useAvisos()
  const [c, setC] = useState(inicial || { nombre: '', nivel: '', localidad: 'Banda del Río Salí', color: '#1f3a8a' })
  const set = (k) => (e) => setC({ ...c, [k]: e.target.value })
  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (c.nombre.trim()) { guardarColegio(c); avisar(inicial ? `Guardaste los cambios de ${c.nombre}.` : `Agregaste ${c.nombre}.`); onCerrar() } }}>
        <button type="button" className="modal__cerrar" onClick={onCerrar} aria-label="Cerrar">×</button>
        <h2 className="modal__titulo">{inicial ? 'Cambiar datos del colegio' : 'Nuevo colegio'}</h2>
        <div className="campos">
          <label>Nombre<input value={c.nombre} onChange={set('nombre')} placeholder="Ej: Escuela Laure" required /></label>
          <label>Niveles<input value={c.nivel} onChange={set('nivel')} placeholder="Ej: Primario, Secundario" /></label>
          <label>Localidad<input value={c.localidad} onChange={set('localidad')} /></label>
          <label>Color del colegio<input type="color" value={c.color} onChange={set('color')} /></label>
        </div>
        <div className="botones-fila botones-fila--modal">
          <button type="button" className="btn btn--borde btn--grande" onClick={onCerrar}>Cancelar</button>
          <button className="btn btn--verde btn--grande"><Icono n="check" /> Guardar</button>
        </div>
      </form>
    </div>
  )
}

export default function Productos() {
  const { colegios, productos, borrarProducto, borrarColegio } = useStore()
  const { avisar, confirmar } = useAvisos()
  const [sel, setSel] = useState(colegios[0]?.id)
  const [editP, setEditP] = useState(null) // producto | 'nuevo'
  const [editC, setEditC] = useState(null) // colegio | 'nuevo'
  const col = colegios.find((c) => c.id === sel)
  const lista = productos.filter((p) => p.colegio === sel)

  async function borrarCol() {
    const n = lista.length
    const ok = await confirmar({
      titulo: `¿Borrar ${col.nombre}?`,
      texto: `Se borran también sus ${n} ${n === 1 ? 'prenda' : 'prendas'} y dejan de verse en la tienda. Esto no se puede deshacer.`,
      si: 'Sí, borrar colegio', no: 'No, dejarlo', peligro: true,
    })
    if (!ok) return
    borrarColegio(col.id)
    setSel(colegios.find((c) => c.id !== col.id)?.id)
    avisar(`Borraste ${col.nombre}.`)
  }

  async function borrarPrenda(p) {
    const ok = await confirmar({
      titulo: `¿Borrar "${p.nombre}"?`,
      texto: 'Deja de verse en la tienda. Esto no se puede deshacer.',
      si: 'Sí, borrar prenda', no: 'No, dejarla', peligro: true,
    })
    if (ok) { borrarProducto(p.id); avisar(`Borraste "${p.nombre}".`) }
  }

  return (
    <>
      <div className="admin__cabeza">
        <h1>Colegios y prendas</h1>
        <button className="btn btn--borde btn--grande" onClick={() => setEditC('nuevo')}><Icono n="mas" /> Agregar colegio</button>
      </div>
      <Explicacion>Elegí un colegio a la izquierda para ver sus prendas. Desde acá cambiás <b>fotos, precios y talles</b>.</Explicacion>

      <div className="productos-admin">
        <div className="caja sin-padding lista-colegios">
          {colegios.map((c) => (
            <button key={c.id} className={'lista-colegios__item' + (c.id === sel ? ' activo' : '')} onClick={() => setSel(c.id)} aria-pressed={c.id === sel}>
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
                <p className="tenue">{col.nivel.replaceAll(' · ', ', ')} · {col.localidad}</p>
              </div>
              <div className="botones-fila">
                <button className="btn btn--rojo btn--grande" onClick={() => setEditP('nuevo')}><Icono n="mas" /> Agregar prenda</button>
                <button className="btn btn--borde" onClick={() => setEditC(col)}><Icono n="lapiz" size={22} /> Datos del colegio</button>
              </div>
            </div>

            {!lista.length && <p className="vacio-admin">Este colegio todavía no tiene prendas. Tocá <b>Agregar prenda</b>.</p>}
            <div className="prendas-admin">
              {lista.map((p) => (
                <article key={p.id} className="prenda-admin">
                  <div className="prenda-admin__foto">{p.imagen ? <img src={p.imagen} alt="" /> : <Prenda tipo={p.tipo} color={p.color} />}</div>
                  <div className="prenda-admin__info">
                    <p className="prenda-admin__nombre">{p.nombre}</p>
                    <p className="tenue">{TIPOS[p.tipo]} · {PARA[paraDe(p)]}</p>
                    <p className="prenda-admin__precio">{pesos(p.precio)}</p>
                    <div className="chips">
                      {Object.entries(p.talles).map(([t, s]) => (
                        <span key={t} className={'chip' + (s === 0 ? ' chip--cero' : s <= p.stockMin ? ' chip--bajo' : '')}>{t.split(' ')[0]}: {s}</span>
                      ))}
                    </div>
                    <p className="tenue chico">{stockTotal(p)} en total</p>
                  </div>
                  <div className="prenda-admin__acciones">
                    <button className="btn btn--negro" onClick={() => setEditP(p)}><Icono n="lapiz" size={22} /> Cambiar</button>
                    <button className="btn btn--borde btn--texto-rojo" onClick={() => borrarPrenda(p)}><Icono n="basura" size={22} /> Borrar</button>
                  </div>
                </article>
              ))}
            </div>
            <p className="leyenda"><span className="chip chip--cero">rojo</span> sin stock · <span className="chip chip--bajo">amarillo</span> se está acabando</p>
            <button className="btn btn--borde btn--texto-rojo borrar-colegio" onClick={borrarCol}><Icono n="basura" size={22} /> Borrar este colegio</button>
          </div>
        )}
      </div>

      {editP && <EditorProducto inicial={editP === 'nuevo' ? null : editP} colegioId={sel} onCerrar={() => setEditP(null)} />}
      {editC && <EditorColegio inicial={editC === 'nuevo' ? null : editC} onCerrar={() => setEditC(null)} />}
    </>
  )
}
