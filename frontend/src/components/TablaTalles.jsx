import { useState } from 'react'
import { createPortal } from 'react-dom'
import { tablaDeTalles, recomendarTalle } from '../data/medidas'

export default function TablaTalles({ producto, onCerrar, onElegir }) {
  const lista = Object.keys(producto.talles)
  const tabla = tablaDeTalles(producto.tipo, lista)
  const [altura, setAltura] = useState('')
  const [contextura, setContextura] = useState('media')
  const sugerido = recomendarTalle(Number(altura), contextura, lista)
  const conRecomendador = producto.tipo !== 'medias'

  return createPortal(
    <div className="modal-fondo" onClick={onCerrar}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Tabla de talles">
        <button className="modal__cerrar" onClick={onCerrar} aria-label="Cerrar">×</button>
        <h3>Tabla de talles</h3>
        <p className="tenue">{producto.nombre}</p>

        {conRecomendador && (
          <div className="recomendador">
            <h4>Te ayudamos a elegir</h4>
            <div className="recomendador__campos">
              <label>Altura (cm)
                <input type="number" min="80" max="210" placeholder="Ej: 140" value={altura} onChange={(e) => setAltura(e.target.value)} />
              </label>
              <label>Contextura
                <select value={contextura} onChange={(e) => setContextura(e.target.value)}>
                  <option value="delgada">Delgada</option>
                  <option value="media">Media</option>
                  <option value="robusta">Robusta</option>
                </select>
              </label>
            </div>
            {sugerido && (
              <p className="recomendador__res">
                Te sugerimos el <b>talle {sugerido}</b>.{' '}
                <button className="link" onClick={() => onElegir(sugerido)}>Elegir este talle</button>
              </p>
            )}
            <p className="tenue chico">Es una guía orientativa. Si estás entre dos talles, conviene el más grande.</p>
          </div>
        )}
        <div className="tabla-scroll">
          <p className="chico tenue">Medidas de la prenda apoyada sobre una mesa, en centímetros.</p>
          <table className="tabla">
            <thead><tr>{tabla.columnas.map((c) => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>
              {tabla.filas.map((f) => (
                <tr key={f[0]} className={f[0] === sugerido ? 'resaltada' : ''}>
                  {f.map((v, i) => <td key={i}>{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>,
    document.body,
  )
}
