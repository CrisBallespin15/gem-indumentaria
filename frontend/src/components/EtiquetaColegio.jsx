import { Link } from 'react-router-dom'
import Escudo from './Escudo'

// Fila de la lista de colegios: escudo, nombre, niveles y flecha.
export default function EtiquetaColegio({ colegio, detalle }) {
  return (
    <Link to={`/colegios/${colegio.id}`} className="fila-col">
      <Escudo colegio={colegio} size={42} />
      <span className="fila-col__txt">
        <span className="fila-col__nombre">{colegio.nombre}</span>
        <span className="fila-col__nivel">{detalle || colegio.nivel.replaceAll(' · ', ', ')}</span>
      </span>
      <span className="fila-col__ver">Ver uniforme <span aria-hidden="true">→</span></span>
    </Link>
  )
}
