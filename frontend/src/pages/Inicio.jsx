import { Link } from 'react-router-dom'
import { useStore, pesos } from '../store'
import EtiquetaColegio from '../components/EtiquetaColegio'
import BuscadorColegio from '../components/BuscadorColegio'
import Carrusel from '../components/Carrusel'

export default function Inicio() {
  const { colegios, config } = useStore()

  return (
    <>
      <section className="hero">
        <div className="contenedor hero__grid">
          <div className="hero__texto">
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
          <p><b>Más de 20 años</b> haciendo uniformes en Banda del Río Salí.</p>
          <p><b>Llega al día siguiente</b> si pagás antes de las {config.horaCorte} hs.</p>
          <p><b>{config.descuentoTransferencia}% de descuento</b> pagando con dinero en Mercado Pago.</p>
          <p><b>Envío {pesos(config.costoEnvio)}</b> en {new Intl.ListFormat('es').format(config.zonasEnvio)}.</p>
        </div>
      </section>

      <Carrusel />

      <section className="contenedor seccion">
        <h2>Elegí el colegio</h2>
        <div className="grilla-colegios">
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
