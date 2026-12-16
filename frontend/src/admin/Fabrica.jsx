import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { Icono, Explicacion, useAvisos } from './Ayuda'
import { Contador } from './Stock'

const corto = (t) => t.split(' ')[0]

// El pedido para la fábrica lo arma Gerardo: elige colegio, prenda, talle y cuántas.
// El sistema no pone cantidades solo; solo avisa qué talles se están acabando.
function FilaPedir({ p, talle, stock, cant, onCambiar }) {
  const bajo = stock <= p.stockMin
  return (
    <li className={'fila-pedir' + (cant > 0 ? ' fila-pedir--anotada' : '')}>
      <span className="fila-talle__talle">Talle <b>{corto(talle)}</b></span>
      <span className="fila-pedir__hay">
        <span className={stock === 0 ? 'rojo' : bajo ? 'fila-talle__hay--bajo' : ''}>Hay {stock}</span>
        {bajo && <span className="etiqueta-acaba">{stock === 0 ? 'No queda' : 'Se está acabando'}</span>}
      </span>
      <Contador valor={cant || ''} onCambiar={onCambiar} min={0} paso={5} etiqueta={`Cuántas pedir de ${p.nombre} talle ${corto(talle)}`} />
    </li>
  )
}

export default function Fabrica() {
  const { productos, colegios, pedidoFabrica, ponerEnFabrica, reemplazarFabrica } = useStore()
  const { avisar, confirmar } = useAvisos()
  const [col, setCol] = useState(null)
  const prendas = productos.filter((p) => p.colegio === col)

  const cantDe = (pid, t) => pedidoFabrica.find((i) => i.productId === pid && i.talle === t)?.cant || 0
  const bajosDe = (cid) => productos.filter((p) => p.colegio === cid)
    .reduce((a, p) => a + Object.values(p.talles).filter((s) => s <= p.stockMin).length, 0)

  // Lo anotado, agrupado por colegio (se ignoran prendas que ya no existen)
  const items = pedidoFabrica
    .map((i) => ({ ...i, p: productos.find((x) => x.id === i.productId) }))
    .filter((i) => i.p)
  const porColegio = {}
  items.forEach((i) => {
    const nombre = colegios.find((c) => c.id === i.p.colegio)?.nombre || 'Sin colegio'
    ;(porColegio[nombre] ||= []).push(i)
  })
  const total = items.reduce((a, i) => a + i.cant, 0)

  function quitar(i) {
    const antes = pedidoFabrica
    ponerEnFabrica(i.productId, i.talle, 0)
    avisar(`Sacaste ${i.p.nombre}, talle ${corto(i.talle)}.`, () => reemplazarFabrica(antes))
  }

  async function vaciar() {
    const ok = await confirmar({ titulo: '¿Borrar todo el pedido?', texto: 'Se borran todas las prendas que anotaste. Después podés tocar Deshacer.', si: 'Sí, borrar todo', peligro: true })
    if (!ok) return
    const antes = pedidoFabrica
    reemplazarFabrica([])
    avisar('Borraste el pedido para la fábrica.', () => reemplazarFabrica(antes))
  }

  return (
    <>
      <div className="admin__cabeza">
        <h1>Pedido para la fábrica</h1>
        {total > 0 && <Link className="btn btn--rojo btn--grande" to="/imprimir/reposicion" target="_blank"><Icono n="imprimir" /> Imprimir pedido</Link>}
      </div>
      <Explicacion>
        Armás vos el pedido: elegís el colegio y escribís <b>cuántas</b> querés de cada talle. Lo que anotás queda guardado
        hasta que lo imprimas. Los talles en amarillo <b>se están acabando</b> en la tienda online.
      </Explicacion>

      <section className="bloque-admin">
        <p className="paso-txt"><span className="guia__n">1</span> Elegí el colegio</p>
        <div className="elegir-colegio">
          {colegios.map((c) => {
            const b = bajosDe(c.id)
            return (
              <button key={c.id} className={col === c.id ? 'activo' : ''} onClick={() => setCol(c.id)} aria-pressed={col === c.id}>
                <span className="punto" style={{ background: c.color }} /> {c.nombre}
                {b > 0 && <span className="burbuja burbuja--amarilla" title={`${b} talles se están acabando`}>{b}</span>}
              </button>
            )
          })}
        </div>

        {col && (
          <>
            <p className="paso-txt"><span className="guia__n">2</span> Escribí cuántas querés pedir de cada talle</p>
            {!prendas.length && <p className="vacio-admin">Este colegio todavía no tiene prendas.</p>}
            {prendas.map((p) => (
              <div key={p.id} className="caja carga-prenda">
                <h3>{p.nombre}</h3>
                <ul className="filas-talle">
                  {Object.entries(p.talles).map(([t, s]) => (
                    <FilaPedir key={t} p={p} talle={t} stock={s} cant={cantDe(p.id, t)} onCambiar={(n) => ponerEnFabrica(p.id, t, n)} />
                  ))}
                </ul>
              </div>
            ))}
          </>
        )}
      </section>

      <section className="bloque-admin">
        <p className="paso-txt"><span className="guia__n">3</span> Revisá tu pedido e imprimilo</p>
        {!items.length && <p className="vacio-admin">Todavía no anotaste ninguna prenda. Elegí un colegio y escribí cuántas querés.</p>}
        {items.length > 0 && (
          <div className="caja resumen-fabrica">
            {Object.entries(porColegio).map(([nombre, lista]) => (
              <div key={nombre}>
                <h3>{nombre}</h3>
                <ul className="resumen-fabrica__lista">
                  {lista.map((i) => (
                    <li key={i.productId + i.talle}>
                      <span><b>{i.cant}</b> × {i.p.nombre} — talle <b>{corto(i.talle)}</b></span>
                      <button className="btn btn--borde" onClick={() => quitar(i)} aria-label={`Sacar ${i.p.nombre} talle ${corto(i.talle)}`}><Icono n="basura" size={20} /> Sacar</button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="resumen-fabrica__total">Total: <b>{total} prendas</b></p>
            <div className="resumen-fabrica__botones">
              <Link className="btn btn--rojo btn--grande" to="/imprimir/reposicion" target="_blank"><Icono n="imprimir" /> Imprimir pedido</Link>
              <button className="btn btn--borde btn--grande" onClick={vaciar}><Icono n="basura" /> Borrar todo</button>
            </div>
          </div>
        )}
      </section>
    </>
  )
}
