import { Link } from 'react-router-dom'
import { useStore, pesos } from '../store'
import EtiquetaColegio from '../components/EtiquetaColegio'
import BuscadorColegio from '../components/BuscadorColegio'
import Carrusel from '../components/Carrusel'
import { Contador } from '../components/Movimiento'

// Íconos de línea para la franja de datos
const ICONOS = {
  fabrica: <path d="M3 21V10l6 4V10l6 4V6h6v15H3ZM7 17h2M13 17h2" />,
  camion: <><path d="M2 7h12v9H2zM14 10h4l3 3v3h-7" /><circle cx="6.5" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" /></>,
  etiqueta: <><path d="M3 12V4h8l10 10-8 8L3 12Z" /><circle cx="7.5" cy="8.5" r="1.4" /></>,
  casa: <path d="M3 11 12 4l9 7M5 10v10h14V10M10 20v-5h4v5" />,
}
const Icono = ({ n }) => (
  <span className="datos__icono" aria-hidden="true">
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ICONOS[n]}</svg>
  </span>
)

export default function Inicio() {
  const { colegios, config } = useStore()

  return (
    <>
      <section className="hero">
        <div className="hero__luz" aria-hidden="true" />
        <div className="contenedor hero__grid">
          <div className="hero__texto">
            <p className="hero__sello">Fábrica propia en Banda del Río Salí</p>
            <h1>Todo el uniforme del colegio, en <span className="subrayado">un solo lugar</span></h1>
            <p>
              Buscá el colegio de tus chicos, elegí los talles y pagá online.
              Te lo llevamos a casa o lo retirás en el local de Belgrano 93, sin esperar.
            </p>
          </div>
          <BuscadorColegio />
        </div>
      </section>

      <section className="datos">
        <div className="contenedor datos__grid">
          <p className="datos__item"><Icono n="fabrica" /><span><b>Más de <Contador hasta={20} /> años</b> haciendo uniformes en Banda del Río Salí.</span></p>
          <p className="datos__item"><Icono n="camion" /><span><b>Llega al día siguiente</b> si pagás antes de las {config.horaCorte} hs.</span></p>
          <p className="datos__item"><Icono n="etiqueta" /><span><b><Contador hasta={config.descuentoTransferencia} duracion={1000} />% de descuento</b> pagando con dinero en Mercado Pago.</span></p>
          <p className="datos__item"><Icono n="casa" /><span><b>Envío {pesos(config.costoEnvio)}</b> en {new Intl.ListFormat('es').format(config.zonasEnvio)}.</span></p>
        </div>
      </section>

      <Carrusel />

      <section className="contenedor seccion">
        <h2>Elegí el colegio</h2>
        <div className="lista-col">
          {colegios.map((c) => <EtiquetaColegio key={c.id} colegio={c} />)}
        </div>
        <p className="aclaracion">¿No está tu colegio? Acercate al local: trabajamos con más escuelas y las vamos sumando a la página.</p>
      </section>

      <section className="como">
        <div className="contenedor">
          <h2>Cómo comprar</h2>
          <ol className="pasos">
            <li><b>Elegí el colegio.</b> Vas a ver solo las prendas de ese uniforme.</li>
            <li><b>Elegí el talle.</b> Cada prenda tiene sus medidas en centímetros, y te ayudamos a calcular el talle con la altura.</li>
            <li><b>Pagá online</b> con Mercado Pago o con tarjeta. Al terminar te damos un número de pedido y un código.</li>
            <li><b>Recibilo o retiralo.</b> El cadete te pide el código al entregar. Si lo retirás, decilo en el local.</li>
          </ol>
          <Link to="/preguntas" className="btn btn--borde">Ver preguntas frecuentes</Link>
        </div>
      </section>
    </>
  )
}
