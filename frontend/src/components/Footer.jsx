import { Link } from 'react-router-dom'
import { Logo } from './Header'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="contenedor footer__grid">
        <div>
          <Logo claro />
          <p className="footer__texto">Uniformes escolares de fábrica propia. Negocio familiar con más de 20 años en Banda del Río Salí.</p>
        </div>
        <div>
          <h4>Local de venta</h4>
          <p>Belgrano 93, Banda del Río Salí</p>
          <p>Lun a vie 9 a 13 y 17 a 21 hs</p>
          <p>Sábados 9 a 13 hs</p>
        </div>
        <div>
          <h4>Tienda</h4>
          <p><Link to="/colegios">Colegios</Link></p>
          <p><Link to="/seguimiento">Seguí tu pedido</Link></p>
          <p><Link to="/preguntas">Preguntas frecuentes</Link></p>
          <p><Link to="/legales#cambios">Cambios</Link></p>
          <p><Link to="/legales">Términos y privacidad</Link></p>
        </div>
      </div>
      <div className="contenedor footer__base">
        <span>© {new Date().getFullYear()} GEM Indumentaria SS</span>
        <Link to="/admin">Acceso administración</Link>
      </div>
    </footer>
  )
}
