import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useStore } from '../store'
import TarjetaProducto from '../components/TarjetaProducto'
import TuLista from '../components/TuLista'
import Escudo from '../components/Escudo'

const SECCIONES = [
  ['diario', 'Uniforme diario', ['chomba', 'remera', 'camisa', 'pantalon', 'bermuda', 'pollera']],
  ['fisica', 'Educación física', ['conjunto', 'medias']],
  ['abrigo', 'Abrigo', ['campera']],
]

export default function Colegio() {
  const { id } = useParams()
  const { colegio, productos, carrito } = useStore()
  const c = colegio(id)
  const [params] = useSearchParams()
  const prenda = params.get('prenda')
  const [tab, setTab] = useState({ id, valor: 'todo' })
  const activa = tab.id === id ? tab.valor : 'todo'

  // Si se llega desde el carrusel, mostrar directamente esa prenda
  useEffect(() => {
    if (!prenda) return
    const el = document.getElementById(`prenda-${prenda}`)
    if (!el) return
    const t1 = setTimeout(() => { el.scrollIntoView({ block: 'center' }); el.classList.add('producto--destacado') }, 60)
    const t2 = setTimeout(() => el.classList.remove('producto--destacado'), 2600)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [prenda])

  if (!c) return <section className="contenedor seccion"><p>Colegio no encontrado. <Link to="/colegios" className="link">Ver colegios</Link></p></section>
  const todos = productos.filter((p) => p.colegio === id)
  const secciones = SECCIONES.filter(([, , tipos]) => todos.some((p) => tipos.includes(p.tipo)))
  const actual = SECCIONES.find(([k]) => k === activa)
  const lista = actual ? todos.filter((p) => actual[2].includes(p.tipo)) : todos
  const cant = carrito.reduce((a, i) => a + i.cant, 0)
  const elegir = (valor) => setTab({ id, valor })

  return (
    <>
      <div className="contenedor colegio">
        <div className="colegio__principal">
          <Link to="/colegios" className="volver">Volver a todos los colegios</Link>
          <header className="colegio__cabeza">
            <Escudo colegio={c} size={66} />
            <div>
              <h1>{c.nombre}</h1>
              <p>{c.nivel.replaceAll(' · ', ', ')}. Uniforme completo.</p>
            </div>
          </header>

          {secciones.length > 1 && (
            <div className="pestanas" role="tablist" aria-label="Tipo de prenda">
              <button role="tab" aria-selected={activa === 'todo'} className={activa === 'todo' ? 'activa' : ''} onClick={() => elegir('todo')}>Todo</button>
              {secciones.map(([k, t]) => (
                <button key={k} role="tab" aria-selected={activa === k} className={activa === k ? 'activa' : ''} onClick={() => elegir(k)}>{t}</button>
              ))}
            </div>
          )}

          <div className="grilla-productos">
            {lista.map((p) => <TarjetaProducto key={p.id} p={p} />)}
          </div>
          {!todos.length && <p className="tenue">Todavía no hay prendas cargadas para este colegio.</p>}
        </div>

        <TuLista />
      </div>

      {cant > 0 && (
        <Link to="/carrito" className="barra-carrito">
          Ver mi carrito ({cant} {cant === 1 ? 'prenda' : 'prendas'})
        </Link>
      )}
    </>
  )
}
