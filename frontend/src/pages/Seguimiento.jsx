import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useStore, pesos, fechaEntrega, fechaLarga, fechaCorta } from '../store'

const soloNumeros = (t) => t.replace(/\D/g, '')

function pasos(p) {
  const retiro = p.entrega === 'retiro'
  return [
    { k: 'pagado', titulo: 'Pago acreditado', texto: `Recibimos tu pago el ${fechaCorta(p.fecha)}` },
    { k: 'preparado', titulo: retiro ? 'Listo para retirar' : 'Preparado', texto: retiro ? 'Ya podés pasar por Belgrano 93 con tu código.' : 'Tu pedido está armado y sale con el cadete.' },
    { k: 'entregado', titulo: 'Entregado', texto: p.entregadoEn ? `Entregado el ${fechaCorta(p.entregadoEn)}` : retiro ? 'Cuando lo retires, aparece acá.' : 'Cuando lo recibas, aparece acá.' },
  ]
}
const ORDEN = { pagado: 0, preparado: 1, entregado: 2 }

export default function Seguimiento() {
  const { pedidos, config } = useStore()
  const [params] = useSearchParams()
  const [numero, setNumero] = useState(params.get('n') || '')
  const [cel, setCel] = useState('')
  const [res, setRes] = useState(null)

  function buscar(e) {
    e.preventDefault()
    const n = Number(soloNumeros(numero))
    const c = soloNumeros(cel)
    if (!n || c.length < 4) return setRes({ error: 'Completá el número de pedido y los últimos 4 números de tu celular.' })
    const p = pedidos.find((x) => x.numero === n && soloNumeros(x.cliente.celular).endsWith(c.slice(-4)))
    setRes(p ? { pedido: p } : { error: 'No encontramos un pedido con esos datos. Revisá el número (está en la pantalla de compra) y el celular que usaste.' })
  }

  const p = res?.pedido
  const actual = p ? ORDEN[p.estado] ?? -1 : -1

  return (
    <section className="contenedor seccion angosto">
      <h1>Seguí tu pedido</h1>
      <p className="tenue">Con el número de pedido y tu celular ves en qué paso está, sin tener que escribirnos.</p>

      <form className="caja seguimiento__form" onSubmit={buscar}>
        <div className="campos campos--2">
          <label>Número de pedido<input inputMode="numeric" value={numero} onChange={(e) => { setNumero(e.target.value); setRes(null) }} placeholder="Ej: 1050" /></label>
          <label>Últimos 4 números de tu celular<input inputMode="numeric" maxLength={4} value={cel} onChange={(e) => { setCel(e.target.value); setRes(null) }} placeholder="Ej: 4521" /></label>
        </div>
        <button className="btn btn--rojo">Ver mi pedido</button>
        {res?.error && <p className="nota nota--alerta">{res.error}</p>}
      </form>

      {p && (
        <div className="caja">
          <div className="caja__fila">
            <h2 className="caja__titulo">Pedido N.º {p.numero}</h2>
            <span className="tenue">{pesos(p.total)}</span>
          </div>

          {p.estado === 'cancelado' ? (
            <p className="nota nota--alerta">Este pedido fue cancelado. Si tenés dudas, acercate al local de Belgrano 93.</p>
          ) : (
            <>
              <ol className="linea-tiempo">
                {pasos(p).map((s, i) => (
                  <li key={s.k} className={i < actual ? 'hecho' : i === actual ? 'actual' : ''}>
                    <b>{s.titulo}</b>
                    {i <= actual && <span>{s.texto}</span>}
                  </li>
                ))}
              </ol>
              {p.estado !== 'entregado' && (
                <div className="codigo codigo--chico">
                  <span>Tu código de {p.entrega === 'envio' ? 'entrega' : 'retiro'}</span>
                  <b>{p.codigo}</b>
                  <small>
                    {p.entrega === 'envio'
                      ? <>Lo recibís el {fechaLarga(fechaEntrega(p.fecha, config.horaCorte))} en {p.cliente.direccion}.</>
                      : <>Retiralo desde el {fechaLarga(fechaEntrega(p.fecha, config.horaCorte))} en Belgrano 93.</>}
                  </small>
                </div>
              )}
            </>
          )}

          <h3>Prendas</h3>
          <ul className="lista-items">
            {p.items.map((i) => <li key={i.productId + i.talle}>{i.cant} × {i.nombre}, talle {i.talle.split(' ')[0]}<br /><span className="tenue chico">{i.colegio}</span></li>)}
          </ul>
        </div>
      )}

      <p className="tenue">¿Perdiste el número de pedido? Acercate al local con tu DNI o <Link to="/visitanos" className="link">escribinos</Link>.</p>
    </section>
  )
}
