import { NavLink, Outlet, Link } from 'react-router-dom'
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

  async function salir() {
    if (await confirmar({ titulo: '¿Salir del panel?', texto: 'Para volver a entrar vas a necesitar el usuario y la clave.', si: 'Sí, salir' })) logout()
  }

  return (
    <aside className="admin__menu">
      <Logo claro />
      <nav aria-label="Panel">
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
        <button className="admin__salir" onClick={salir}><Icono n="salir" size={22} /> Salir</button>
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
