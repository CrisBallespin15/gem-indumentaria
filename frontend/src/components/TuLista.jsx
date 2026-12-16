import { Link } from 'react-router-dom'
import { useStore, pesos } from '../store'

// Panel lateral con lo que se va agregando. En el celular se reemplaza por la barra inferior.
export default function TuLista() {
  const { carrito, producto, cambiarCant, config } = useStore()
  const items = carrito.map((i) => ({ ...i, p: producto(i.productId) })).filter((i) => i.p)
  const cant = items.reduce((a, i) => a + i.cant, 0)
  const total = items.reduce((a, i) => a + i.p.precio * i.cant, 0)

  return (
    <aside className="tu-lista" aria-label="Tu lista">
      <div className="tu-lista__cabeza">
        <h2>Tu lista</h2>
        <span>{cant ? `${cant} ${cant === 1 ? 'prenda' : 'prendas'}` : 'vacía'}</span>
      </div>

      {!items.length && <p className="tu-lista__vacia">Todavía está vacía. Elegí el talle y tocá "Agregar al carrito" en cada prenda.</p>}

      {items.length > 0 && (
        <ul className="tu-lista__items">
          {items.map((i) => (
            <li key={i.productId + i.talle}>
              <div>
                <b>{i.p.nombre}</b>
                <span>Talle {i.talle.split(' ')[0]}, {pesos(i.p.precio)}</span>
              </div>
              <div className="cantidad cantidad--chica">
                <button type="button" onClick={() => cambiarCant(i.productId, i.talle, i.cant - 1)} aria-label={`Quitar una ${i.p.nombre}`}>−</button>
                <span>{i.cant}</span>
                <button type="button" onClick={() => cambiarCant(i.productId, i.talle, i.cant + 1)} disabled={i.cant >= (i.p.talles[i.talle] ?? 0)} aria-label={`Sumar una ${i.p.nombre}`}>+</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="tu-lista__total">
        <span>Total</span>
        <b>{pesos(total)}</b>
      </div>
      {total > 0 && <p className="tu-lista__mp">{pesos(total * (1 - config.descuentoTransferencia / 100))} con dinero en Mercado Pago</p>}
      <Link to="/carrito" className={'btn btn--rojo btn--ancho' + (items.length ? '' : ' btn--apagado')} aria-disabled={!items.length} onClick={(e) => !items.length && e.preventDefault()}>
        Continuar con la compra
      </Link>
    </aside>
  )
}
