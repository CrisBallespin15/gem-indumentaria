import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore, pesos, fechaCorta, fechaEntrega, fechaLarga, ESTADOS, MEDIOS } from '../store'

const FILTROS = [
  ['pagado', 'A preparar'],
  ['preparado', 'Preparados'],
  ['entregado', 'Entregados'],
  ['cancelado', 'Cancelados'],
  ['todos', 'Todos'],
]

function VerificarCodigo() {
  const { pedidos, cambiarEstado } = useStore()
  const [codigo, setCodigo] = useState('')
  const [res, setRes] = useState(null)

  function verificar(e) {
    e.preventDefault()
    const c = codigo.trim().toUpperCase().replace(/\s/g, '')
    const p = pedidos.find((x) => x.codigo === c)
    if (!p) return setRes({ tipo: 'mal', texto: 'Ese código no corresponde a ningún pedido. No entregues.' })
    if (p.estado === 'entregado') return setRes({ tipo: 'mal', texto: `El pedido N.º ${p.numero} ya fue entregado el ${fechaCorta(p.entregadoEn || p.fecha)}.` })
    if (p.estado === 'cancelado') return setRes({ tipo: 'mal', texto: `El pedido N.º ${p.numero} está cancelado.` })
    setRes({ tipo: 'ok', pedido: p })
  }

  return (
    <div className="caja verificar">
      <h2 className="caja__titulo">Buscar por código</h2>
      <p className="tenue chico">Si alguien viene a retirar y no sabés el número de pedido, escribí el código que te dice.</p>
      <form onSubmit={verificar} className="verificar__form">
        <input value={codigo} onChange={(e) => { setCodigo(e.target.value); setRes(null) }} placeholder="Ej: AJ74" maxLength={6} />
        <button className="btn btn--negro">Verificar</button>
      </form>
      {res?.tipo === 'mal' && <p className="nota nota--alerta">{res.texto}</p>}
      {res?.tipo === 'ok' && (
        <div className="nota nota--ok">
          <p>Código correcto: <b>Pedido N.º {res.pedido.numero}</b> de {res.pedido.cliente.nombre} ({res.pedido.items.reduce((a, i) => a + i.cant, 0)} prendas).</p>
          <button className="btn btn--rojo" onClick={() => { cambiarEstado(res.pedido.numero, 'entregado'); setRes({ tipo: 'hecho', texto: `Pedido N.º ${res.pedido.numero} marcado como entregado.` }); setCodigo('') }}>
            Marcar como entregado
          </button>
        </div>
      )}
      {res?.tipo === 'hecho' && <p className="nota nota--ok">{res.texto}</p>}
    </div>
  )
}

export default function Pedidos() {
  const { pedidos, cambiarEstado, config } = useStore()
  const [filtro, setFiltro] = useState('pagado')
  const [abierto, setAbierto] = useState(null)
  const lista = pedidos.filter((p) => filtro === 'todos' || p.estado === filtro)
  const aPreparar = pedidos.filter((p) => p.estado === 'pagado')
  const hoy = new Date().toDateString()
  const ventasHoy = pedidos.filter((p) => p.estado !== 'cancelado' && new Date(p.fecha).toDateString() === hoy)

  return (
    <>
      <div className="admin__cabeza">
        <h1>Pedidos</h1>
        {aPreparar.length > 0 && (
          <div className="botones-fila botones-fila--sin-margen">
            <Link className="btn btn--rojo" to="/imprimir/preparacion" target="_blank">Lista de preparación</Link>
            <Link className="btn btn--negro" to={`/imprimir/ticket/${aPreparar.map((p) => p.numero).join(',')}`} target="_blank">
              Imprimir {aPreparar.length} tickets
            </Link>
            <button className="btn btn--borde" onClick={() => { if (confirm(`¿Marcar los ${aPreparar.length} pedidos como preparados?`)) aPreparar.forEach((p) => cambiarEstado(p.numero, 'preparado')) }}>
              Marcar todos como preparados
            </button>
          </div>
        )}
      </div>

      <div className="indicadores">
        <div className="caja"><span>A preparar</span><b>{aPreparar.length}</b></div>
        <div className="caja"><span>Ventas de hoy</span><b>{ventasHoy.length}</b></div>
        <div className="caja"><span>Facturado hoy</span><b>{pesos(ventasHoy.reduce((a, p) => a + p.total, 0))}</b></div>
        <div className="caja"><span>Corte diario</span><b>{config.horaCorte} hs</b></div>
      </div>

      <VerificarCodigo />

      <div className="filtros">
        {FILTROS.map(([k, t]) => (
          <button key={k} className={'filtro' + (filtro === k ? ' filtro--activo' : '')} onClick={() => setFiltro(k)}>
            {t} <span>{k === 'todos' ? pedidos.length : pedidos.filter((p) => p.estado === k).length}</span>
          </button>
        ))}
      </div>

      <div className="caja sin-padding">
        <table className="tabla tabla--admin">
          <thead>
            <tr><th>N.º</th><th>Fecha</th><th>Cliente</th><th>Entrega</th><th className="der">Total</th><th>Estado</th><th></th></tr>
          </thead>
          <tbody>
            {lista.map((p) => (
              <FilaPedido key={p.numero} p={p} abierto={abierto === p.numero} onToggle={() => setAbierto(abierto === p.numero ? null : p.numero)} cambiarEstado={cambiarEstado} horaCorte={config.horaCorte} />
            ))}
            {!lista.length && <tr><td colSpan={7} className="tenue centro">No hay pedidos en esta lista.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}

// Entregar un pedido desde su propia fila, sin copiar códigos.
// Retiro: se pide el código a quien retira y se controla contra este pedido.
// Envío: el cadete ya controló el código con el cliente, así que alcanza con confirmar.
function Entrega({ p, cambiarEstado }) {
  const [codigo, setCodigo] = useState('')
  const [error, setError] = useState('')

  if (p.entrega === 'envio') {
    return (
      <div className="entrega">
        <b>¿El cadete ya lo entregó?</b>
        <p className="tenue chico">El cadete le pidió el código {p.codigo} al cliente al entregar.</p>
        <button className="btn btn--rojo" onClick={() => cambiarEstado(p.numero, 'entregado')}>Marcar como entregado</button>
      </div>
    )
  }

  function confirmar(e) {
    e.preventDefault()
    if (codigo.trim().toUpperCase().replace(/\s/g, '') === p.codigo) cambiarEstado(p.numero, 'entregado')
    else setError('El código no coincide. No entregues el pedido.')
  }

  return (
    <form className="entrega" onSubmit={confirmar}>
      <label htmlFor={`cod-${p.numero}`}><b>Pedile el código a quien retira</b></label>
      <div className="entrega__fila">
        <input id={`cod-${p.numero}`} value={codigo} maxLength={4} autoFocus autoComplete="off" placeholder="AB12"
          onChange={(e) => { setCodigo(e.target.value.toUpperCase()); setError('') }} />
        <button className="btn btn--rojo" disabled={codigo.trim().length < 4}>Entregar</button>
      </div>
      {error && <p className="error">{error}</p>}
    </form>
  )
}

function Copiar({ texto }) {
  const [ok, setOk] = useState(false)
  async function copiar(e) {
    e.stopPropagation()
    try { await navigator.clipboard.writeText(texto); setOk(true); setTimeout(() => setOk(false), 1500) } catch { /* sin permiso */ }
  }
  return <button type="button" className="btn-copiar" onClick={copiar} aria-label={`Copiar código ${texto}`}>{ok ? 'Copiado ✓' : 'Copiar'}</button>
}

function FilaPedido({ p, abierto, onToggle, cambiarEstado, horaCorte }) {
  const pendiente = ['pagado', 'preparado'].includes(p.estado)
  return (
    <>
      <tr className={'fila-pedido' + (abierto ? ' fila-pedido--abierta' : '')} onClick={onToggle}>
        <td><b>{p.numero}</b></td>
        <td>{fechaCorta(p.fecha)}</td>
        <td>{p.cliente.nombre}<br /><span className="tenue chico">{p.cliente.celular}</span></td>
        <td>{p.entrega === 'envio' ? `Envío, ${p.cliente.localidad}` : 'Retiro en local'}</td>
        <td className="der">{pesos(p.total)}</td>
        <td><span className={'estado estado--' + p.estado}>{ESTADOS[p.estado]}</span></td>
        <td className="der nowrap">
          {p.estado === 'preparado' && !abierto && <button className="btn btn--chico btn--rojo" onClick={(e) => { e.stopPropagation(); onToggle() }}>Entregar</button>}
          {' '}{abierto ? '▴' : '▾'}
        </td>
      </tr>
      {abierto && (
        <tr className="detalle">
          <td colSpan={7}>
            <div className="detalle__grid">
              <div>
                <h4>Prendas</h4>
                <ul className="lista-items">
                  {p.items.map((i) => (
                    <li key={i.productId + i.talle}><b>{i.cant} ×</b> {i.nombre}, <b>talle {i.talle.split(' ')[0]}</b><br /><span className="tenue chico">{i.colegio}</span></li>
                  ))}
                </ul>
                {pendiente && <Entrega key={p.numero} p={p} cambiarEstado={cambiarEstado} />}
                {p.estado === 'entregado' && <p className="nota nota--ok">Entregado{p.entregadoEn ? ` el ${fechaCorta(p.entregadoEn)}` : ''}.</p>}
              </div>
              <div>
                <h4>Datos</h4>
                <p className="codigo-fila">Código: <b className="mono">{p.codigo}</b> <Copiar texto={p.codigo} /></p>
                <p>{MEDIOS[p.medioPago]}{p.cuotas > 1 ? `, ${p.cuotas} cuotas` : ''}</p>
                {p.entrega === 'envio' && <p>{p.cliente.direccion}, {p.cliente.localidad}</p>}
                <p>{p.entrega === 'envio' ? 'Entregar' : 'Retira'} el {fechaLarga(fechaEntrega(p.fecha, horaCorte))}</p>
              </div>
              <div className="detalle__acciones">
                <Link className="btn btn--negro" to={`/imprimir/ticket/${p.numero}`} target="_blank">Imprimir ticket</Link>
                {p.estado === 'pagado' && <button className="btn btn--borde" onClick={() => cambiarEstado(p.numero, 'preparado')}>Marcar preparado</button>}
                <button className="btn btn--borde" disabled title="Se conecta con ARCA en la versión final">Emitir factura ARCA</button>
                <a className="btn btn--borde" href={`https://wa.me/549${p.cliente.celular.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp al cliente</a>
                {pendiente && (
                  <button className="link rojo" onClick={() => { if (confirm(`¿Cancelar el pedido ${p.numero}? El stock vuelve a la tienda.`)) cambiarEstado(p.numero, 'cancelado') }}>
                    Cancelar pedido
                  </button>
                )}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}
