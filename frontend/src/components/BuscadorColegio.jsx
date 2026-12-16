import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'

const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export function filtrarColegios(colegios, q) {
  return colegios.filter((c) => norm(c.nombre + ' ' + c.localidad).includes(norm(q.trim())))
}

// Buscador con sugerencias y accesos rápidos a los colegios
export default function BuscadorColegio() {
  const { colegios } = useStore()
  const [q, setQ] = useState('')
  const buscando = q.trim().length >= 2
  const lista = buscando ? filtrarColegios(colegios, q) : colegios

  return (
    <div className="buscador">
      <label htmlFor="buscar-colegio" className="buscador__label">¿A qué colegio va?</label>
      <input
        id="buscar-colegio"
        type="search"
        placeholder="Escribí el nombre del colegio"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoComplete="off"
      />
      <div className="buscador__chips">
        {lista.slice(0, 6).map((c) => (
          <Link key={c.id} to={`/colegios/${c.id}`} className="chip-colegio">
            <span className="punto" style={{ background: c.color }} />
            {c.nombre.replace(/^(Colegio|Escuela) (de )?/, '')}
          </Link>
        ))}
      </div>
      {buscando && !lista.length && <p className="buscador__vacio">No lo encontramos. Probá con otra palabra o consultá en el local.</p>}
      <p className="buscador__nota">Colegios, prendas y precios de ejemplo para esta demo.</p>
    </div>
  )
}
