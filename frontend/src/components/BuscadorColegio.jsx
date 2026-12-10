import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'

const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export function filtrarColegios(colegios, q) {
  return colegios.filter((c) => norm(c.nombre + ' ' + c.localidad).includes(norm(q.trim())))
}

// Buscador con sugerencias: escribir parte del nombre y tocar el colegio.
export default function BuscadorColegio() {
  const { colegios } = useStore()
  const [q, setQ] = useState('')
  const res = q.trim().length >= 2 ? filtrarColegios(colegios, q).slice(0, 5) : []

  return (
    <div className="buscador">
      <label htmlFor="buscar-colegio" className="buscador__label">Buscá el colegio</label>
      <input
        id="buscar-colegio"
        type="search"
        placeholder="Escribí el nombre, por ejemplo: Valle"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoComplete="off"
      />
      {q.trim().length >= 2 && (
        <ul className="buscador__lista">
          {res.map((c) => (
            <li key={c.id}>
              <Link to={`/colegios/${c.id}`}>
                <span className="punto" style={{ background: c.color }} />
                {c.nombre}
              </Link>
            </li>
          ))}
          {!res.length && <li className="buscador__vacio">No lo encontramos. Probá con otra palabra o mirá la lista completa.</li>}
        </ul>
      )}
    </div>
  )
}
