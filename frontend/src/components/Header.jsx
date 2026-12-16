import { Link, NavLink } from 'react-router-dom'
import { useState } from 'react'
import { useStore } from '../store'
import { BarraProgreso, useScrolleado } from './Movimiento'

import logoGem from '../assets/logo-gem.png'
import logoGemBlanco from '../assets/logo-gem-blanco.png'

// Logo real de GEM Indumentaria. "claro" es la versión para fondos oscuros.
export function Logo({ claro = false }) {
  return <img className="logo" src={claro ? logoGemBlanco : logoGem} alt="GEM Indumentaria" width="351" height="240" />
}

export default function Header() {
  const { carrito } = useStore()
  const [abierto, setAbierto] = useState(false)
  const cant = carrito.reduce((a, i) => a + i.cant, 0)
  const cerrar = () => setAbierto(false)
  const bajo = useScrolleado(24)

  return (
    <header className={'header' + (bajo ? ' header--bajo' : '')}>
      <div className="contenedor header__fila">
        <Link to="/" onClick={cerrar} className="marca" aria-label="GEM Indumentaria, inicio"><Logo /><span className="marca__sub">Uniformes escolares<br />Banda del Río Salí</span></Link>
        <nav className={'nav' + (abierto ? ' nav--abierto' : '')} aria-label="Principal">
          <NavLink to="/colegios" onClick={cerrar}>Colegios</NavLink>
          <NavLink to="/seguimiento" onClick={cerrar}>Mi pedido</NavLink>
          <NavLink to="/preguntas" onClick={cerrar}>Preguntas</NavLink>
          <NavLink to="/visitanos" onClick={cerrar}>Dónde estamos</NavLink>
        </nav>
        <div className="header__acciones">
          <Link to="/carrito" className="btn-carrito" onClick={cerrar}>
            Carrito{cant > 0 && <span key={cant} className="burbuja" aria-label={`${cant} prendas`}>{cant}</span>}
          </Link>
          <button className="menu-btn" onClick={() => setAbierto(!abierto)} aria-expanded={abierto}>
            {abierto ? 'Cerrar' : 'Menú'}
          </button>
        </div>
      </div>
      <BarraProgreso />
    </header>
  )
}
