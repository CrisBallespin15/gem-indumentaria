import { useStore } from '../store'

const DIR = 'Belgrano 93, Banda del Río Salí, Tucumán'

export default function Visitanos() {
  const { config } = useStore()
  const q = encodeURIComponent(DIR)
  return (
    <section className="contenedor seccion">
      <h1>Visitanos</h1>
      <div className="visitanos">
        <div className="caja">
          <h2 className="caja__titulo">Local de venta</h2>
          <p className="grande">Belgrano 93<br />Banda del Río Salí, Tucumán</p>
          <p>Hace más de 15 años en el mismo lugar, con el colectivo en la puerta.</p>
          <h3>Horarios</h3>
          <table className="tabla tabla--simple">
            <tbody>
              <tr><td>Lunes a viernes</td><td>9 a 13 hs y 17 a 21 hs</td></tr>
              <tr><td>Sábados</td><td>9 a 13 hs</td></tr>
              <tr><td>Domingos</td><td>Cerrado</td></tr>
            </tbody>
          </table>
          <div className="botones-fila">
            <a className="btn btn--rojo" href={`https://www.google.com/maps/dir/?api=1&destination=${q}`} target="_blank" rel="noreferrer">Cómo llegar</a>
            <a className="btn btn--borde" href={`https://wa.me/${config.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>
            <a className="btn btn--borde" href="https://www.facebook.com/" target="_blank" rel="noreferrer">Facebook</a>
          </div>
          <p className="tenue chico">Fábrica: Sarmiento 566 (no atiende al público).</p>
        </div>
        <iframe
          className="mapa"
          title="Mapa del local"
          loading="lazy"
          src={`https://www.google.com/maps?q=${q}&output=embed`}
        />
      </div>
    </section>
  )
}
