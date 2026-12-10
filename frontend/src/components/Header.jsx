import { Link, NavLink } from 'react-router-dom'
import { useState } from 'react'
import { useStore } from '../store'

export function Logo({ claro }) {
  return (
    <span className={'logo' + (claro ? ' logo--claro' : '')}>
      <b>GEM</b>
      <span>Indumentaria</span>
    </span>
  )
}

export default function Header() {
  const { carrito } = useStore()
  const [abierto, setAbierto] = useState(false)
  const cant = carrito.reduce((a, i) => a + i.cant, 0)
  const cerrar = () => setAbierto(false)

  return (
    <header className="header">
      <div className="contenedor header__fila">
        <Link to="/" onClick={cerrar} aria-label="Inicio"><Logo /></Link>
        <nav className={'nav' + (abierto ? ' nav--abierto' : '')}>
          <NavLink to="/colegios" onClick={cerrar}>Colegios</NavLink>
          <NavLink to="/preguntas" onClick={cerrar}>Preguntas</NavLink>
          <NavLink to="/visitanos" onClick={cerrar}>Visitanos</NavLink>
        </nav>
        <div className="header__acciones">
          <Link to="/carrito" className="btn-carrito" onClick={cerrar}>
            Carrito{cant > 0 && <span className="burbuja">{cant}</span>}
          </Link>
          <button className="hamburguesa" onClick={() => setAbierto(!abierto)} aria-label="Menú">
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  )
}
