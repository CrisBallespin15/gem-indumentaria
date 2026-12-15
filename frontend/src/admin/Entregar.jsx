import { useRef, useState } from 'react'
import { useStore, fechaCorta } from '../store'
import { Icono, Explicacion, useAvisos } from './Ayuda'
import { Prendas } from './Pedidos'

const limpiar = (t) => t.toUpperCase().replace(/[^A-Z0-9]/g, '')

// Entregar: se escribe el código que dice quien retira y el sistema dice si se puede entregar
export default function Entregar() {
  const { pedidos, cambiarEstado } = useStore()
  const { avisar } = useAvisos()
  const [codigo, setCodigo] = useState('')
  const [res, setRes] = useState(null)
  const campo = useRef(null)
  const listos = pedidos.filter((p) => p.estado === 'preparado')

  function buscar(e) {
    e.preventDefault()
    const c = limpiar(codigo)
    const p = pedidos.find((x) => x.codigo === c)
    if (!p) return setRes({ tipo: 'mal', titulo: 'No entregues', texto: `El código ${c} no es de ningún pedido. Pedile que lo lea de nuevo.` })
    if (p.estado === 'entregado') return setRes({ tipo: 'mal', titulo: 'No entregues', texto: `Ese pedido (N.º ${p.numero}) ya se entregó el ${fechaCorta(p.entregadoEn || p.fecha)}.` })
    if (p.estado === 'cancelado') return setRes({ tipo: 'mal', titulo: 'No entregues', texto: `Ese pedido (N.º ${p.numero}) está cancelado.` })
    setRes({ tipo: 'ok', pedido: p })
  }

  function entregar(p) {
    const antes = p.estado
    cambiarEstado(p.numero, 'entregado')
    avisar(`Pedido N.º ${p.numero} de ${p.cliente.nombre} entregado.`, () => cambiarEstado(p.numero, antes))
    setRes(null)
    setCodigo('')
    campo.current?.focus()
  }

  return (
    <>
      <div className="admin__cabeza"><h1>Entregar un pedido</h1></div>
      <Explicacion>Pedile el <b>código de 4 letras y números</b> a la persona que viene a retirar. Escribilo acá y el sistema te dice si podés entregar.</Explicacion>

      <form className="codigo-grande" onSubmit={buscar}>
        <label htmlFor="codigo-entrega">Código que te dice</label>
        <div className="codigo-grande__fila">
          <input
            id="codigo-entrega" ref={campo} value={codigo} maxLength={4} autoFocus autoComplete="off" spellCheck="false" placeholder="AB12"
            onChange={(e) => { setCodigo(limpiar(e.target.value)); setRes(null) }}
          />
          <button className="btn btn--rojo btn--grande" disabled={codigo.length < 4}><Icono n="lupa" /> Buscar</button>
        </div>
      </form>

      {res?.tipo === 'mal' && (
        <div className="veredicto veredicto--mal" role="alert">
          <span className="veredicto__icono"><Icono n="cruz" size={40} /></span>
          <div><h2>{res.titulo}</h2><p>{res.texto}</p></div>
        </div>
      )}

      {res?.tipo === 'ok' && (
        <div className="veredicto veredicto--ok" role="status">
          <span className="veredicto__icono"><Icono n="check" size={40} /></span>
          <div className="veredicto__cuerpo">
            <h2>Código correcto. Podés entregar.</h2>
            <p className="veredicto__quien">Pedido <b>N.º {res.pedido.numero}</b> de <b>{res.pedido.cliente.nombre}</b></p>
            {res.pedido.estado === 'pagado' && <p className="nota nota--alerta">Ojo: este pedido todavía no figura como preparado. Revisá que esté todo antes de darlo.</p>}
            <p className="veredicto__sub">Controlá que en la bolsa esté esto:</p>
            <Prendas p={res.pedido} />
            <button className="btn btn--verde btn--grande" onClick={() => entregar(res.pedido)}><Icono n="check" /> Ya lo entregué</button>
          </div>
        </div>
      )}

      <section className="bloque-admin">
        <h2>Listos para entregar <span className="contador">{listos.length}</span></h2>
        {!listos.length && <p className="vacio-admin">No hay pedidos preparados esperando.</p>}
        <div className="tarjetas-pedido">
          {listos.map((p) => (
            <article key={p.numero} className="tarjeta-pedido">
              <div className="tarjeta-pedido__cabeza">
                <span className="tarjeta-pedido__num">N.º {p.numero}</span>
                <span className={'etiqueta-entrega etiqueta-entrega--' + p.entrega}>
                  <Icono n={p.entrega === 'envio' ? 'moto' : 'local'} size={20} /> {p.entrega === 'envio' ? 'Lo lleva el cadete' : 'Retira en el local'}
                </span>
              </div>
              <p className="tarjeta-pedido__cliente">{p.cliente.nombre}</p>
              {p.entrega === 'envio' ? (
                <>
                  <p className="tenue">{p.cliente.direccion}, {p.cliente.localidad}. El cadete le pide el código <b className="mono">{p.codigo}</b> al cliente.</p>
                  <button className="btn btn--verde btn--grande btn--ancho" onClick={() => entregar(p)}><Icono n="check" /> El cadete ya lo entregó</button>
                </>
              ) : (
                <p className="tenue">Cuando venga, pedile el código y escribilo arriba.</p>
              )}
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
