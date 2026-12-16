import { useEffect, useState } from 'react'
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import { useStore } from '../store'
import { Logo } from '../components/Header'
import { AvisosProvider, Icono, useAvisos } from './Ayuda'

// Cuántos talles están por debajo del mínimo
export const contarBajos = (productos) => productos.reduce((a, p) => a + Object.values(p.talles).filter((s) => s <= p.stockMin).length, 0)

function Menu() {
  const { logout, pedidos, productos, pedidoFabrica } = useStore()
  const { confirmar } = useAvisos()
  const aPreparar = pedidos.filter((p) => p.estado === 'pagado').length
  const listos = pedidos.filter((p) => p.estado === 'preparado').length
  const bajos = contarBajos(productos)

  const items = [
    ['/admin', 'inicio', 'Inicio', null, true],
    ['/admin/pedidos', 'pedidos', 'Pedidos', aPreparar],
    ['/admin/entregar', 'entregar', 'Entregar', listos],
    ['/admin/hay', 'ojo', 'Ver lo que hay'],
    ['/admin/stock', 'caja', 'Cargar mercadería', bajos, false, 'amarilla'],
    ['/admin/fabrica', 'fabrica', 'Pedido a fábrica', pedidoFabrica.reduce((a, i) => a + i.cant, 0), false, 'gris'],
    ['/admin/productos', 'remera', 'Colegios y prendas'],
    ['/admin/resumen', 'grafico', 'Ventas'],
    ['/admin/config', 'ajustes', 'Ajustes'],
  ]

  // Celular: el menú se abre con un botón y ocupa toda la pantalla
  const [abierto, setAbierto] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setAbierto(false) }, [pathname])
  useEffect(() => {
    if (!abierto) return
    const esc = (e) => e.key === 'Escape' && setAbierto(false)
    document.addEventListener('keydown', esc)
    document.body.classList.add('sin-scroll')
    return () => { document.removeEventListener('keydown', esc); document.body.classList.remove('sin-scroll') }
  }, [abierto])
  const actual = items.find(([to, , , , end]) => (end ? pathname === to : pathname.startsWith(to))) || items[0]
  const pendientes = aPreparar + listos

  async function salir() {
    if (await confirmar({ titulo: '¿Salir del panel?', texto: 'Para volver a entrar vas a necesitar el usuario y la clave.', si: 'Sí, salir' })) logout()
  }

  return (
    <aside className={'admin__menu' + (abierto ? ' admin__menu--abierto' : '')}>
      <div className="admin__barra">
        <Logo claro />
        <span className="admin__actual"><Icono n={actual[1]} size={24} /> {actual[2]}</span>
        <button className="admin__boton-menu" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} aria-controls="menu-panel">
          <Icono n={abierto ? 'cruz' : 'menu'} size={30} />
          <span>{abierto ? 'Cerrar' : 'Menú'}</span>
          {!abierto && pendientes > 0 && <span className="burbuja">{pendientes}</span>}
        </button>
      </div>
      <nav aria-label="Panel" id="menu-panel">
        {items.map(([to, ic, txt, n, end, color]) => (
          <NavLink key={to} to={to} end={end}>
            <Icono n={ic} />
            <span className="admin__menu-txt">{txt}</span>
            {n > 0 && <span className={'burbuja' + (color ? ' burbuja--' + color : '')}>{n}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="admin__pie">
        <Link to="/" target="_blank"><Icono n="tienda" size={22} /> Ver la tienda</Link>
        <button className="admin__salir" onClick={() => { setAbierto(false); salir() }}><Icono n="salir" size={22} /> Salir</button>
      </div>
    </aside>
  )
}

export default function AdminLayout() {
  return (
    <AvisosProvider>
      <div className="admin">
        <Menu />
        <main className="admin__contenido">
          <Outlet />
        </main>
      </div>
    </AvisosProvider>
  )
}
