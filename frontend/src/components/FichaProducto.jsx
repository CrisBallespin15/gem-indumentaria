import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useStore, pesos, stockTotal } from '../store'
import { TIPOS, PARA, paraDe } from '../data/seed'
import { Escenario, gruposDeTalles } from './TarjetaProducto'
import TablaTalles from './TablaTalles'

// Ficha de la prenda: se abre al tocar cualquier prenda (foto a la izquierda, compra a la derecha).
export default function FichaProducto({ p, onCerrar }) {
  const { agregar, carrito, config, colegio } = useStore()
  const total = stockTotal(p)
  const agotado = total === 0
  // si hay un solo talle con stock, ya viene elegido
  const conStock = Object.entries(p.talles).filter(([, s]) => s > 0)
  const [talle, setTalle] = useState(conStock.length === 1 ? conStock[0][0] : '')
  const [cant, setCant] = useState(1)
  const [tabla, setTabla] = useState(false)
  const [ok, setOk] = useState(false)
  const col = colegio(p.colegio)
  const enCarrito = carrito.find((i) => i.productId === p.id && i.talle === talle)?.cant || 0
  const disponible = talle ? Math.max(0, p.talles[talle] - enCarrito) : 0
  const precioMp = p.precio * (1 - config.descuentoTransferencia / 100)
  const corto = (t) => t.split(' ')[0]

  // cerrar con Escape y no mover la página de fondo
  useEffect(() => {
    const tecla = (e) => { if (e.key === 'Escape' && !tabla) onCerrar() }
    document.addEventListener('keydown', tecla)
    const antes = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', tecla); document.body.style.overflow = antes }
  }, [onCerrar, tabla])

  function elegir(t) { setTalle(t); setCant(1); setOk(false) }

  function sumar() {
    agregar(p.id, talle, Math.min(cant, disponible))
    setOk(true)
    setCant(1)
  }

  let estado = null
  if (agotado) estado = ['sin', 'Sin stock', 'Esta prenda no tiene talles disponibles por ahora. Consultanos en el local.']
  else if (!talle) estado = null
  else if (disponible === 0) estado = ['sin', `Sin stock en talle ${corto(talle)}`, enCarrito ? 'Ya tenés en el carrito todas las unidades de este talle.' : 'Probá con otro talle.']
  else if (disponible <= 5) estado = ['poco', `Quedan ${disponible} en talle ${corto(talle)}`, 'Últimas unidades.']
  else estado = ['ok', `Talle ${corto(talle)} disponible`, null]

  return createPortal(
    <>
    <div className="modal-fondo ficha-fondo" onClick={onCerrar}>
      <div className="ficha" role="dialog" aria-modal="true" aria-label={p.nombre} onClick={(e) => e.stopPropagation()}>
        <button className="ficha__cerrar" onClick={onCerrar} aria-label="Cerrar">×</button>

        <div className="ficha__foto">
          <Escenario p={p} color={col?.color} />
        </div>

        <div className="ficha__info">
          <div className="ficha__scroll">
            <p className="ficha__cat">{TIPOS[p.tipo]} <span aria-hidden="true">·</span> {PARA[paraDe(p)]}</p>
            <h2 className="ficha__nombre">{p.nombre}</h2>
            {col && <p className="ficha__colegio">{col.nombre}</p>}

            <div className="ficha__precios">
              <span className="ficha__precio">{pesos(p.precio)}</span>
              <span className="precios__mp"><b>{pesos(precioMp)}</b> con dinero en Mercado Pago</span>
            </div>

            <div className="ficha__talles">
              <div className="selector__cabeza">
                <span>{agotado ? 'Talles' : talle ? `Talle: ${corto(talle)}` : 'Elegí el talle'}</span>
                <button className="link" onClick={() => setTabla(true)}>Guía de talles</button>
              </div>
              {gruposDeTalles(p).map(([titulo, lista], _, todos) => (
                <div className="selector__grupo" key={titulo}>
                  {todos.length > 1 && <span className="selector__titulo">{titulo}</span>}
                  <div className="talles">
                    {lista.map(([t, s]) => (
                      <button
                        key={t}
                        className={'talle' + (talle === t ? ' talle--activo' : '') + (s === 0 ? ' talle--agotado' : '')}
                        disabled={s === 0}
                        aria-pressed={talle === t}
                        aria-label={s === 0 ? `Talle ${t}, sin stock` : `Talle ${t}`}
                        onClick={() => elegir(t)}
                      >
                        {corto(t)}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {estado && (
              <div className={'ficha__estado ficha__estado--' + estado[0]} role="status">
                <b>{estado[1]}</b>
                {estado[2] && <span>{estado[2]}</span>}
              </div>
            )}

            <ul className="ficha__datos">
              <li>Envío {pesos(config.costoEnvio)} a {config.zonasEnvio.join(', ')}</li>
              <li>Pagando antes de las {config.horaCorte} hs, llega al día siguiente</li>
              <li>Cambios de talle en el local</li>
            </ul>
          </div>

          <div className="ficha__compra">
            <div className="cantidad" aria-label="Cantidad">
              <button onClick={() => setCant(Math.max(1, cant - 1))} disabled={!talle || disponible === 0 || cant <= 1} aria-label="Una menos">−</button>
              <span aria-live="polite">{talle && disponible > 0 ? cant : 0}</span>
              <button onClick={() => setCant(Math.min(disponible, cant + 1))} disabled={!talle || cant >= disponible} aria-label="Una más">+</button>
            </div>
            <button className={'btn btn--ancho ' + (ok ? 'btn--ok' : 'btn--rojo')} disabled={agotado || !talle || disponible === 0} onClick={sumar}>
              {agotado ? 'Sin stock' : ok ? 'Agregado al carrito ✓' : !talle ? 'Elegí el talle' : disponible === 0 ? 'Sin stock en este talle' : <>Agregar<span className="ficha__largo"> al carrito</span> · {pesos(p.precio * cant)}</>}
            </button>
            {ok && (
              <div className="ficha__seguir">
                <button className="link" onClick={onCerrar}>Seguir comprando</button>
                <Link to="/carrito" className="link" onClick={onCerrar}>Ver carrito</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
    {tabla && <TablaTalles producto={p} onCerrar={() => setTabla(false)} onElegir={(t) => { if (p.talles[t] > 0) elegir(t); setTabla(false) }} />}
    </>,
    document.body,
  )
}
