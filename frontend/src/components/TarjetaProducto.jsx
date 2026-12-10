import { useState } from 'react'
import { useStore, pesos, stockTotal } from '../store'
import { TIPOS } from '../data/seed'
import Prenda from './Prenda'
import TablaTalles from './TablaTalles'

const esNumero = (t) => /^\d/.test(t)

// Separa los talles de niño (números) de los de adulto (letras) para que sea más fácil encontrarlos
function grupos(p) {
  const entradas = Object.entries(p.talles)
  if (p.tipo === 'medias') return [['Talle', entradas]]
  const ninos = entradas.filter(([t]) => esNumero(t))
  const adultos = entradas.filter(([t]) => !esNumero(t))
  return [['Niños', ninos], ['Adultos', adultos]].filter(([, l]) => l.length)
}

export function Escenario({ p, color, children }) {
  return (
    <div className="escenario" style={{ '--c': color }}>
      {p.imagen ? <img src={p.imagen} alt={p.nombre} /> : <Prenda tipo={p.tipo} color={p.color} />}
      <span className="colgante">{TIPOS[p.tipo]}</span>
      {children}
    </div>
  )
}

export default function TarjetaProducto({ p }) {
  const { agregar, carrito, config, colegio } = useStore()
  const [talle, setTalle] = useState('')
  const [tabla, setTabla] = useState(false)
  const [ok, setOk] = useState(false)
  const total = stockTotal(p)
  const agotado = total === 0
  const enCarrito = carrito.find((i) => i.productId === p.id && i.talle === talle)?.cant || 0
  const disponible = talle ? p.talles[talle] - enCarrito : 0
  const precioMp = p.precio * (1 - config.descuentoTransferencia / 100)
  const col = colegio(p.colegio)

  function sumar() {
    agregar(p.id, talle, 1)
    setOk(true)
    setTimeout(() => setOk(false), 1800)
  }

  return (
    <article id={`prenda-${p.id}`} className={'producto' + (agotado ? ' producto--agotado' : '')}>
      <Escenario p={p} color={col?.color}>
        {agotado && <span className="aviso-stock aviso-stock--sin">Sin stock</span>}
        {!agotado && total <= 12 && <span className="aviso-stock">Últimas unidades</span>}
      </Escenario>

      <div className="producto__cuerpo">
        <h3>{p.nombre}</h3>

        <div className="precios">
          <span className="precios__lista">{pesos(p.precio)}</span>
          <span className="precios__mp">
            <b>{pesos(precioMp)}</b> con dinero en Mercado Pago
          </span>
        </div>

        <div className="selector">
          <div className="selector__cabeza">
            <span>{agotado ? 'Sin talles disponibles por ahora' : 'Elegí el talle'}</span>
            <button className="link" onClick={() => setTabla(true)}>Ver medidas</button>
          </div>
          {grupos(p).map(([titulo, lista]) => (
            <div className="selector__grupo" key={titulo}>
              {grupos(p).length > 1 && <span className="selector__titulo">{titulo}</span>}
              <div className="talles">
                {lista.map(([t, s]) => (
                  <button
                    key={t}
                    className={'talle' + (talle === t ? ' talle--activo' : '') + (s === 0 ? ' talle--agotado' : '')}
                    disabled={s === 0}
                    aria-pressed={talle === t}
                    aria-label={s === 0 ? `Talle ${t}, sin stock` : `Talle ${t}`}
                    onClick={() => setTalle(t)}
                  >
                    {t.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="producto__pie">
          <p className={'stock-info' + (talle && disponible <= 5 ? ' stock-info--poco' : '')} aria-live="polite">
            {!talle ? ' ' : disponible > 5 ? `Talle ${talle.split(' ')[0]} disponible` : disponible > 0 ? `Talle ${talle.split(' ')[0]}: quedan ${disponible}` : 'Ya agregaste todas las unidades de este talle'}
          </p>
          <button className={'btn btn--ancho ' + (ok ? 'btn--ok' : 'btn--rojo')} disabled={!talle || disponible <= 0} onClick={sumar}>
            {agotado ? 'Sin stock' : ok ? 'Agregado al carrito ✓' : talle ? 'Agregar al carrito' : 'Primero elegí el talle'}
          </button>
        </div>
      </div>
      {tabla && <TablaTalles producto={p} onCerrar={() => setTabla(false)} onElegir={(t) => { if (p.talles[t] > 0) setTalle(t); setTabla(false) }} />}
    </article>
  )
}
