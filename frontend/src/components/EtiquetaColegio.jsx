import { Link } from 'react-router-dom'

// Tarjeta del colegio con forma de etiqueta cosida, en el color del uniforme.
export default function EtiquetaColegio({ colegio, detalle }) {
  return (
    <Link to={`/colegios/${colegio.id}`} className="etiqueta-col" style={{ '--c': colegio.color }}>
      <span className="etiqueta-col__nombre">{colegio.nombre}</span>
      <span className="etiqueta-col__nivel">{detalle || colegio.nivel.replaceAll(' · ', ', ')}</span>
      <span className="etiqueta-col__ver">Ver uniforme</span>
    </Link>
  )
}
