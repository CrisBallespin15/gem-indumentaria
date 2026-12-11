import { NavLink, Outlet, Link } from 'react-router-dom'
import { useStore } from '../store'
import { Logo } from '../components/Header'

export default function AdminLayout() {
  const { logout, pedidos, productos } = useStore()
  const aPreparar = pedidos.filter((p) => p.estado === 'pagado').length
  const bajos = productos.reduce((a, p) => a + Object.values(p.talles).filter((s) => s <= p.stockMin).length, 0)

  return (
    <div className="admin">
      <aside className="admin__menu">
        <Logo claro />
        <nav>
          <NavLink to="/admin" end>Pedidos {aPreparar > 0 && <span className="burbuja">{aPreparar}</span>}</NavLink>
          <NavLink to="/admin/resumen">Resumen de ventas</NavLink>
          <NavLink to="/admin/productos">Colegios y productos</NavLink>
          <NavLink to="/admin/stock">Stock y reposición {bajos > 0 && <span className="burbuja burbuja--amarilla">{bajos}</span>}</NavLink>
          <NavLink to="/admin/config">Configuración</NavLink>
        </nav>
        <div className="admin__pie">
          <Link to="/" target="_blank">Ver tienda ↗</Link>
          <button className="link" onClick={logout}>Cerrar sesión</button>
        </div>
      </aside>
      <div className="admin__contenido">
        <Outlet />
      </div>
    </div>
  )
}

