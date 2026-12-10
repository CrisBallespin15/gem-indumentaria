import { Link } from 'react-router-dom'
import { useStore } from '../store'
import Prenda from '../components/Prenda'

export default function Inicio() {
  const { colegios, config } = useStore()

  return (
    <>
      <section className="hero">
        <div className="contenedor hero__grid">
          <div>
            <p className="etiqueta">Fábrica propia · Banda del Río Salí</p>
            <h1>El uniforme del colegio, sin hacer fila.</h1>
            <p className="hero__texto">
              Elegí el colegio, el talle y pagá online. Te lo llevamos a tu casa o lo retirás en el local de Belgrano 93.
            </p>
            <div className="hero__botones">
              <Link to="/colegios" className="btn btn--rojo">Buscar mi colegio</Link>
              <Link to="/visitanos" className="btn btn--borde">Dónde estamos</Link>
            </div>
          </div>
          <div className="hero__prendas" aria-hidden="true">
            <Prenda tipo="chomba" color="#ffffff" className="hero__p1" />
            <Prenda tipo="pantalon" color="#1d1d1f" className="hero__p2" />
            <Prenda tipo="campera" color="#d7192f" className="hero__p3" />
          </div>
        </div>
      </section>

      <section className="franja">
        <div className="contenedor franja__grid">
          <div><b>20 años</b><span>haciendo uniformes en La Banda</span></div>
          <div><b>Fábrica propia</b><span>misma moldería y calidad de siempre</span></div>
          <div><b>Pedidos hasta las {config.horaCorte} hs</b><span>se entregan al día siguiente</span></div>
          <div><b>Hasta {config.descuentoTransferencia}% off</b><span>pagando con dinero en cuenta</span></div>
        </div>
      </section>

      <section className="contenedor seccion">
        <div className="seccion__cabeza">
          <h2>Colegios</h2>
          <Link to="/colegios" className="link">Ver todos</Link>
        </div>
        <div className="grilla-colegios">
          {colegios.slice(0, 6).map((c) => (
            <Link to={`/colegios/${c.id}`} key={c.id} className="tarjeta-colegio">
              <span className="tarjeta-colegio__color" style={{ background: c.color }} />
              <div>
                <h3>{c.nombre}</h3>
                <p>{c.nivel}</p>
              </div>
              <span className="flecha">→</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="contenedor seccion">
        <h2>Cómo comprar</h2>
        <ol className="pasos">
          <li><b>Elegí el colegio</b><span>Vas a ver solo las prendas de ese uniforme.</span></li>
          <li><b>Elegí el talle</b><span>Cada prenda tiene su tabla de medidas y un ayudante para elegir el talle.</span></li>
          <li><b>Pagá online</b><span>Con Mercado Pago o tarjeta. El pedido queda confirmado al acreditarse el pago.</span></li>
          <li><b>Recibilo o retiralo</b><span>Te damos un código de entrega. Lo pide el cadete o te lo pedimos en el local.</span></li>
        </ol>
      </section>
    </>
  )
}
