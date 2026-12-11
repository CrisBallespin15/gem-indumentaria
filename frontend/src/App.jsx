import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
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
import Seguimiento from './pages/Seguimiento'
import { useStore } from './store'

function Protegido({ children }) {
  const { adminOk } = useStore()
  return adminOk ? children : <Navigate to="/admin/login" replace />
}

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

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

  if (pathname.startsWith('/admin')) {
    return (
      <Routes>
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin" element={<Protegido><AdminLayout /></Protegido>}>
          <Route index element={<Pedidos />} />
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
      <main>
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
    </>
  )
}
