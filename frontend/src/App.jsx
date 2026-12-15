import { Routes, Route, Navigate, useLocation, Link } from 'react-router-dom'
import { useEffect } from 'react'
import Header from './components/Header'
import Footer from './components/Footer'
import Inicio from './pages/Inicio'
import Colegios from './pages/Colegios'
import Colegio from './pages/Colegio'
import Carrito from './pages/Carrito'
import PagoSimulado from './pages/PagoSimulado'
import PedidoConfirmado from './pages/PedidoConfirmado'
import Preguntas from './pages/Preguntas'
import Visitanos from './pages/Visitanos'
import Legales from './pages/Legales'
import AdminLayout from './admin/AdminLayout'
import Login from './admin/Login'
import Pedidos from './admin/Pedidos'
import Productos from './admin/Productos'
import Stock from './admin/Stock'
import Config from './admin/Config'
import Ticket from './admin/Ticket'
import Reposicion from './admin/Reposicion'
import Preparacion from './admin/Preparacion'
import Resumen from './admin/Resumen'
import InicioAdmin from './admin/Inicio'
import Entregar from './admin/Entregar'
import Seguimiento from './pages/Seguimiento'
import Nuevo from './pages/Nuevo'
import { useStore, pesos } from './store'
import { useRevelar, BotonArriba } from './components/Movimiento'

function Protegido({ children }) {
  const { adminOk } = useStore()
  return adminOk ? children : <Navigate to="/admin/login" replace />
}

export default function App() {
  const { pathname } = useLocation()
  const { carrito, producto } = useStore()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
  useRevelar()

  // Barra flotante del carrito (celular): siempre a mano, con la cantidad y el total
  const cant = carrito.reduce((a, i) => a + i.cant, 0)
  const total = carrito.reduce((a, i) => a + (producto(i.productId)?.precio || 0) * i.cant, 0)
  const enCompra = /^\/(carrito|pago|pedido)/.test(pathname)
  const conBarra = cant > 0 && !enCompra

  // Vistas de impresión: sin encabezado ni pie
  if (pathname.startsWith('/imprimir')) {
    return (
      <Routes>
        <Route path="/imprimir/ticket/:numeros" element={<Protegido><Ticket /></Protegido>} />
        <Route path="/imprimir/reposicion" element={<Protegido><Reposicion /></Protegido>} />
        <Route path="/imprimir/preparacion" element={<Protegido><Preparacion /></Protegido>} />
      </Routes>
    )
  }

  // Versión de prueba del rediseño: página propia, sin el encabezado ni el pie de la tienda
  if (pathname.startsWith('/nuevo')) return <Nuevo />

  if (pathname.startsWith('/admin')) {
    return (
      <Routes>
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin" element={<Protegido><AdminLayout /></Protegido>}>
          <Route index element={<InicioAdmin />} />
          <Route path="pedidos" element={<Pedidos />} />
          <Route path="entregar" element={<Entregar />} />
          <Route path="resumen" element={<Resumen />} />
          <Route path="productos" element={<Productos />} />
          <Route path="stock" element={<Stock />} />
          <Route path="config" element={<Config />} />
        </Route>
      </Routes>
    )
  }

  return (
    <>
      <div className="aviso-demo">Ya estamos tomando pedidos para el ciclo lectivo 2027. <span>Versión de demostración: pagos simulados.</span></div>
      <Header />
      <main key={pathname} className="pagina">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/colegios" element={<Colegios />} />
          <Route path="/colegios/:id" element={<Colegio />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/pago" element={<PagoSimulado />} />
          <Route path="/pedido/:numero" element={<PedidoConfirmado />} />
          <Route path="/seguimiento" element={<Seguimiento />} />
          <Route path="/preguntas" element={<Preguntas />} />
          <Route path="/visitanos" element={<Visitanos />} />
          <Route path="/legales" element={<Legales />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      {conBarra && (
        <Link to="/carrito" className="barra-carrito" key={cant}>
          <span className="barra-carrito__cant">{cant}</span>
          <span className="barra-carrito__txt">Ver mi carrito</span>
          <b>{pesos(total)}</b>
        </Link>
      )}
      <BotonArriba alto={conBarra} />
    </>
  )
}
