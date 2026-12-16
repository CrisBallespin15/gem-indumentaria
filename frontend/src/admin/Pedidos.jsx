import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore, pesos, fechaCorta, fechaEntrega, fechaLarga, MEDIOS } from '../store'
import { Icono, Explicacion, useAvisos } from './Ayuda'

const PESTANAS = [
  ['pagado', 'Para preparar'],
  ['preparado', 'Listos para entregar'],
  ['entregado', 'Entregados'],
  ['cancelado', 'Cancelados'],
]

const norm = (t) => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

// Lista de prendas de un pedido, en letra grande
export function Prendas({ p }) {
  return (
    <ul className="prendas-pedido">
      {p.items.map((i) => (
        <li key={i.productId + i.talle}>
          <span className="prendas-pedido__cant">{i.cant}</span>
          <span className="prendas-pedido__nombre">{i.nombre}<small>{i.colegio}</small></span>
          <span className="prendas-pedido__talle">Talle <b>{i.talle.split(' ')[0]}</b></span>
        </li>
      ))}
    </ul>
  )
}

export default function Pedidos() {
  const { pedidos, cambiarEstado } = useStore()
  const { avisar, confirmar } = useAvisos()
  const [pestana, setPestana] = useState('pagado')
  const [q, setQ] = useState('')
  const aPreparar = pedidos.filter((p) => p.estado === 'pagado')
  const buscando = q.trim().length > 0
  const lista = pedidos.filter((p) => (buscando ? norm(`${p.numero} ${p.cliente.nombre} ${p.codigo}`).includes(norm(q.trim())) : p.estado === pestana))

  async function todosPreparados() {
    const n = aPreparar.length
    const ok = await confirmar({
      titulo: `¿Ya preparaste los ${n} pedidos?`,
      texto: 'Pasan a la lista "Listos para entregar".',
      si: 'Sí, ya están preparados',
    })
    if (!ok) return
    const numeros = aPreparar.map((p) => p.numero)
    numeros.forEach((x) => cambiarEstado(x, 'preparado'))
    avisar(`${n} pedidos pasaron a "Listos para entregar".`, () => numeros.forEach((x) => cambiarEstado(x, 'pagado')))
  }

  return (
    <>
      <div className="admin__cabeza"><h1>Pedidos</h1></div>
      <Explicacion>Cada pedido que se paga en la página aparece en <b>Para preparar</b>. Cuando lo armás, tocá <b>Ya lo preparé</b>.</Explicacion>

      {aPreparar.length > 0 && !buscando && pestana === 'pagado' && (
        <section className="guia">
          <h2>Para preparar los {aPreparar.length} pedidos nuevos, seguí estos pasos:</h2>
          <ol className="guia__pasos">
            <li>
              <span className="guia__n">1</span>
              <div><b>Imprimí la lista de preparación</b><span>Te dice qué sacar de la fábrica: prenda, talle y cantidad.</span></div>
              <Link className="btn btn--negro btn--grande" to="/imprimir/preparacion" target="_blank"><Icono n="imprimir" /> Imprimir lista</Link>
            </li>
            <li>
              <span className="guia__n">2</span>
              <div><b>Imprimí los tickets</b><span>Uno por bolsa, con el nombre, los talles y el código.</span></div>
              <Link className="btn btn--negro btn--grande" to={`/imprimir/ticket/${aPreparar.map((p) => p.numero).join(',')}`} target="_blank"><Icono n="imprimir" /> Imprimir {aPreparar.length} tickets</Link>
            </li>
            <li>
              <span className="guia__n">3</span>
              <div><b>Cuando estén las bolsas listas, avisá</b><span>Pasan a "Listos para entregar".</span></div>
              <button className="btn btn--verde btn--grande" onClick={todosPreparados}><Icono n="check" /> Ya preparé todos</button>
            </li>
          </ol>
        </section>
      )}

      <div className="barra-pedidos">
        <div className="pestanas-admin" role="tablist" aria-label="Qué pedidos ver">
          {PESTANAS.map(([k, t]) => {
            const n = pedidos.filter((p) => p.estado === k).length
            return (
              <button key={k} role="tab" aria-selected={!buscando && pestana === k} className={!buscando && pestana === k ? 'activa' : ''} onClick={() => { setPestana(k); setQ('') }}>
                {t} <span>{n}</span>
              </button>
            )
          })}
        </div>
        <label className="buscar-admin">
          <Icono n="lupa" size={22} />
          <input type="search" placeholder="Buscar por nombre o número" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar pedido por nombre, número o código" />
        </label>
      </div>

      {buscando && <p className="tenue">{lista.length} {lista.length === 1 ? 'pedido encontrado' : 'pedidos encontrados'} para "{q}".</p>}
      {!lista.length && <p className="vacio-admin">{buscando ? 'No encontramos ningún pedido con ese nombre o número.' : 'No hay pedidos en esta lista.'}</p>}

      <div className="tarjetas-pedido">
        {lista.map((p) => <TarjetaPedido key={p.numero} p={p} />)}
      </div>
    </>
  )
}

const ESTADO_TXT = { pagado: 'Para preparar', preparado: 'Listo para entregar', entregado: 'Entregado', cancelado: 'Cancelado' }

function TarjetaPedido({ p }) {
  const { cambiarEstado, config } = useStore()
  const { avisar, confirmar } = useAvisos()
  const prendas = p.items.reduce((a, i) => a + i.cant, 0)

  function preparado() {
    cambiarEstado(p.numero, 'preparado')
    avisar(`Pedido N.º ${p.numero} listo para entregar.`, () => cambiarEstado(p.numero, 'pagado'))
  }
  function entregadoCadete() {
    const antes = p.estado
    cambiarEstado(p.numero, 'entregado')
    avisar(`Pedido N.º ${p.numero} entregado.`, () => cambiarEstado(p.numero, antes))
  }
  async function cancelar() {
    const ok = await confirmar({
      titulo: `¿Cancelar el pedido N.º ${p.numero}?`,
      texto: `Es de ${p.cliente.nombre}. Las prendas vuelven al stock de la tienda. Esto no se puede deshacer, y la devolución del dinero se hace desde Mercado Pago.`,
      si: 'Sí, cancelar pedido', no: 'No, dejarlo', peligro: true,
    })
    if (ok) { cambiarEstado(p.numero, 'cancelado'); avisar(`Pedido N.º ${p.numero} cancelado.`) }
  }

  return (
    <article className={'tarjeta-pedido tarjeta-pedido--' + p.estado}>
      <div className="tarjeta-pedido__cabeza">
        <span className="tarjeta-pedido__num">N.º {p.numero}</span>
        <span className={'estado estado--' + p.estado}>{ESTADO_TXT[p.estado]}</span>
        <span className="tenue tarjeta-pedido__fecha">{fechaCorta(p.fecha)}</span>
      </div>

      <div className="tarjeta-pedido__grid">
        <div>
          <p className="tarjeta-pedido__cliente">{p.cliente.nombre}</p>
          <p className="tarjeta-pedido__dato"><span className={'etiqueta-entrega etiqueta-entrega--' + p.entrega}><Icono n={p.entrega === 'envio' ? 'moto' : 'local'} size={20} /> {p.entrega === 'envio' ? 'Envío a domicilio' : 'Retira en el local'}</span></p>
          {p.entrega === 'envio' && <p className="tarjeta-pedido__dato">{p.cliente.direccion}, {p.cliente.localidad}</p>}
          {['pagado', 'preparado'].includes(p.estado) && <p className="tarjeta-pedido__dato">{p.entrega === 'envio' ? 'Entregar' : 'Retira'} el <b>{fechaLarga(fechaEntrega(p.fecha, config.horaCorte))}</b></p>}
          <p className="tarjeta-pedido__dato">Celular: {p.cliente.celular}</p>
          <p className="tarjeta-pedido__dato">Código de retiro: <b className="mono">{p.codigo}</b></p>
        </div>
        <div>
          <p className="tarjeta-pedido__sub">{prendas} {prendas === 1 ? 'prenda' : 'prendas'}</p>
          <Prendas p={p} />
          <p className="tarjeta-pedido__total">Total <b>{pesos(p.total)}</b> <span className="tenue">· {MEDIOS[p.medioPago]}{p.cuotas > 1 ? `, ${p.cuotas} cuotas` : ''}</span></p>
        </div>
      </div>

      <div className="tarjeta-pedido__acciones">
        {p.estado === 'pagado' && (
          <>
            <Link className="btn btn--borde btn--grande" to={`/imprimir/ticket/${p.numero}`} target="_blank"><Icono n="imprimir" /> Imprimir ticket</Link>
            <button className="btn btn--verde btn--grande" onClick={preparado}><Icono n="check" /> Ya lo preparé</button>
          </>
        )}
        {p.estado === 'preparado' && (
          <>
            <Link className="btn btn--borde btn--grande" to={`/imprimir/ticket/${p.numero}`} target="_blank"><Icono n="imprimir" /> Imprimir ticket</Link>
            {p.entrega === 'envio'
              ? <button className="btn btn--verde btn--grande" onClick={entregadoCadete}><Icono n="check" /> El cadete ya lo entregó</button>
              : <Link className="btn btn--rojo btn--grande" to="/admin/entregar"><Icono n="entregar" /> Entregar (pedir código)</Link>}
          </>
        )}
        {p.estado === 'entregado' && <p className="verde tarjeta-pedido__hecho"><Icono n="check" size={22} /> Entregado{p.entregadoEn ? ` el ${fechaCorta(p.entregadoEn)}` : ''}</p>}

        <details className="mas-opciones">
          <summary>Más opciones</summary>
          <div className="mas-opciones__lista">
            <a className="btn btn--borde" href={`https://wa.me/549${p.cliente.celular.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"><Icono n="whatsapp" size={22} /> Escribirle por WhatsApp</a>
            <button className="btn btn--borde" disabled title="Se conecta con ARCA en la versión final">Emitir factura ARCA (próximamente)</button>
            {['pagado', 'preparado'].includes(p.estado) && <button className="btn btn--borde btn--texto-rojo" onClick={cancelar}><Icono n="cruz" size={22} /> Cancelar pedido</button>}
          </div>
        </details>
      </div>
    </article>
  )
}
