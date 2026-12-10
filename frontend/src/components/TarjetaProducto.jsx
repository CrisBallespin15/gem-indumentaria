import { useStore, pesos, stockTotal } from '../store'
import { TIPOS } from '../data/seed'
import Prenda from './Prenda'

const esNumero = (t) => /^\d/.test(t)

// Separa los talles de niño (números) de los de adulto (letras) para que sea más fácil encontrarlos
export function gruposDeTalles(p) {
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

// Rango de talles para mostrar en la tarjeta, ej. "4 a XXL"
function rango(p) {
  const l = Object.keys(p.talles).map((t) => t.split(' ')[0])
  return l.length > 1 ? `${l[0]} a ${l[l.length - 1]}` : l[0] || ''
}

// Tarjeta de la grilla: al tocarla se abre la ficha de la prenda
export default function TarjetaProducto({ p, onAbrir }) {
  const { config, colegio } = useStore()
  const total = stockTotal(p)
  const agotado = total === 0
  const precioMp = p.precio * (1 - config.descuentoTransferencia / 100)
  const col = colegio(p.colegio)

  return (
    <article id={`prenda-${p.id}`} className={'producto producto--clic' + (agotado ? ' producto--agotado' : '')}>
      <button className="producto__abrir" onClick={() => onAbrir(p)} aria-label={`Ver ${p.nombre}`}>
        <Escenario p={p} color={col?.color}>
          {agotado && <span className="aviso-stock aviso-stock--sin">Sin stock</span>}
          {!agotado && total <= 12 && <span className="aviso-stock">Últimas unidades</span>}
        </Escenario>

        <span className="producto__cuerpo">
          <span className="producto__nombre">{p.nombre}</span>
          <span className="precios">
            <span className="precios__lista">{pesos(p.precio)}</span>
            <span className="precios__mp"><b>{pesos(precioMp)}</b> con dinero en Mercado Pago</span>
          </span>
          <span className="producto__talles">Talles {rango(p)}</span>
          <span className={'btn btn--ancho ' + (agotado ? 'btn--borde' : 'btn--rojo')}>{agotado ? 'Ver prenda' : 'Elegir talle y comprar'}</span>
        </span>
      </button>
    </article>
  )
}
