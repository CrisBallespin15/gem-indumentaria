import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function Legales() {
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView()
  }, [hash])

  return (
    <section className="contenedor seccion angosto legales">
      <h1>Términos, cambios y privacidad</h1>
      <p className="tenue">Texto de ejemplo para la demo. La versión final se revisa con GEM Indumentaria SS antes de publicarse.</p>

      <h2 id="cambios">Política de cambios</h2>
      <ul>
        <li>Los cambios de talle se hacen <b>solo de forma presencial</b> en el local de Belgrano 93, Banda del Río Salí, en el horario de atención.</li>
        <li>La prenda tiene que estar en las mismas condiciones en que se entregó: sin uso, sin lavar, sin manchas (incluido maquillaje) y con su etiqueta.</li>
        <li>No se realizan cambios por envío ni se retiran prendas a domicilio.</li>
        <li>El cambio queda sujeto al stock del talle pedido.</li>
      </ul>

      <h2>Compras online</h2>
      <ul>
        <li>El vendedor es GEM Indumentaria SS. Los precios están expresados en pesos argentinos e incluyen IVA.</li>
        <li>El pedido se confirma cuando el pago queda acreditado. Hasta ese momento el stock no queda reservado.</li>
        <li>El envío a domicilio se realiza solo en las localidades indicadas. Para el resto, el pedido se retira en el local.</li>
        <li>Para entregar un pedido se solicita el código de entrega o retiro. Sin ese código no se entrega.</li>
        <li>El precio con descuento aplica solo al medio de pago indicado en cada caso.</li>
      </ul>

      <h2>Privacidad</h2>
      <p>
        Los datos que cargás (nombre, celular y dirección) se usan solo para preparar, entregar y facturar tu pedido, y para contactarte si hay algún problema
        con la entrega. No se comparten con terceros, salvo el procesador de pagos. Podés pedir que se eliminen escribiéndonos, conforme a la Ley 25.326 de
        Protección de Datos Personales.
      </p>
    </section>
  )
}
