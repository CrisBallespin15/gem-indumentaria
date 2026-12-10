import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useStore } from '../store'

export default function Colegios() {
  const { colegios, productos } = useStore()
  const [q, setQ] = useState('')
  const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  const lista = colegios.filter((c) => norm(c.nombre + ' ' + c.localidad).includes(norm(q)))

  return (
    <section className="contenedor seccion">
      <h1>Elegí el colegio</h1>
      <input className="buscador" type="search" placeholder="Buscar colegio o escuela…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="grilla-colegios">
        {lista.map((c) => (
          <Link to={`/colegios/${c.id}`} key={c.id} className="tarjeta-colegio">
            <span className="tarjeta-colegio__color" style={{ background: c.color }} />
            <div>
              <h3>{c.nombre}</h3>
              <p>{c.nivel} · {productos.filter((p) => p.colegio === c.id).length} prendas</p>
            </div>
            <span className="flecha">→</span>
          </Link>
        ))}
      </div>
      {!lista.length && <p className="tenue">No encontramos ese colegio. Consultanos por WhatsApp, puede que lo tengamos en el local.</p>}
    </section>
  )
}
