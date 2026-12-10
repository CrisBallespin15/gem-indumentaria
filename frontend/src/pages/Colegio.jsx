import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useStore } from '../store'
import TarjetaProducto from '../components/TarjetaProducto'
import TuLista from '../components/TuLista'
import Escudo from '../components/Escudo'
import { paraDe } from '../data/seed'

const GRUPOS = [['varones', 'Varones'], ['mujeres', 'Mujeres'], ['jardin', 'Jardín']]
// Una prenda unisex aparece en Varones y en Mujeres; las de jardín solo en Jardín.
const esDe = (p, g) => { const x = paraDe(p); return x === g || (x === 'unisex' && g !== 'jardin') }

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
  const [tab, setTab] = useState({ id: null, valor: null })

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
  const grupos = GRUPOS.filter(([g]) => todos.some((p) => esDe(p, g)))
  const pp = prenda && todos.find((p) => p.id === prenda)
  const inicial = (pp && grupos.find(([g]) => esDe(pp, g))?.[0]) || grupos[0]?.[0]
  const activa = tab.id === id && grupos.some(([g]) => g === tab.valor) ? tab.valor : inicial
  const delGrupo = todos.filter((p) => esDe(p, activa))
  const bloques = SECCIONES.map(([k, t, tipos]) => [k, t, delGrupo.filter((p) => tipos.includes(p.tipo))]).filter(([, , l]) => l.length)
  const otras = delGrupo.filter((p) => !SECCIONES.some(([, , tipos]) => tipos.includes(p.tipo)))
  if (otras.length) bloques.push(['otras', 'Otras prendas', otras])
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

          {grupos.length > 1 && (
            <div className="para" role="tablist" aria-label="¿Para quién es el uniforme?">
              <span className="para__label">¿Para quién es?</span>
              <div className="para__opciones">
                {grupos.map(([g, t]) => (
                  <button key={g} role="tab" aria-selected={activa === g} className={activa === g ? 'activa' : ''} onClick={() => elegir(g)}>{t}</button>
                ))}
              </div>
            </div>
          )}

          {bloques.map(([k, t, l]) => (
            <section key={k} className="bloque-prendas">
              <h2 className="bloque-prendas__titulo">{t}</h2>
              <div className="grilla-productos">
                {l.map((p) => <TarjetaProducto key={p.id} p={p} />)}
              </div>
            </section>
          ))}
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
