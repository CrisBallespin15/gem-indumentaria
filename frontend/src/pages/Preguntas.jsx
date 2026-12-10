import { Link } from 'react-router-dom'
import { useStore, pesos } from '../store'

export default function Preguntas() {
  const { config } = useStore()
  const faq = [
    ['¿Cómo sé si hay stock?', 'En cada prenda solo se pueden elegir los talles que tenemos. Si un talle aparece tachado, no hay en este momento. Lo que ves en la página es lo que está disponible para la venta online.'],
    ['¿Cuánto sale el envío y hasta dónde llegan?', `El envío cuesta ${pesos(config.costoEnvio)} y lo hacemos en ${config.zonasEnvio.join(', ')}. Para otras localidades (Los Ralos, Delfín Gallo, Florida, etc.) podés retirar en el local o mandar a buscar tu pedido con el código de retiro.`],
    ['¿Cuándo me llega?', `Los pedidos pagados hasta las ${config.horaCorte} hs se entregan o se pueden retirar al día siguiente. Los que entran después, al otro día.`],
    ['¿Cómo puedo pagar?', `Con Mercado Pago (dinero en cuenta o transferencia dentro de Mercado Pago) tenés ${config.descuentoTransferencia}% de descuento. Con tarjeta de débito o crédito pagás el precio de lista y podés elegir cuotas.`],
    ['¿Qué es el código de entrega?', 'Es un código de 2 letras y 2 números que te damos al confirmar el pago. Si te lo enviamos, el cadete te lo pide para entregar. Si retirás, lo decís en el local. Así nadie se lleva un pedido que no es suyo.'],
    ['¿Puedo mandar a otra persona o un Uber a retirar?', 'Sí. Pasale el número de pedido y el código de retiro. Sin el código no entregamos el pedido.'],
    ['¿Cómo elijo el talle?', 'Cada prenda tiene su tabla de medidas y un ayudante que sugiere el talle según la altura. Si estás entre dos talles, te conviene el más grande.'],
    ['¿Puedo cambiar una prenda?', 'Sí, los cambios se hacen solo en el local de Belgrano 93, con la prenda en las mismas condiciones en que la recibiste (sin uso, sin manchas y con su etiqueta).'],
    ['¿Mi colegio no aparece?', 'Escribinos o acercate al local: trabajamos con más colegios y vamos sumando los uniformes a la tienda online.'],
  ]
  return (
    <section className="contenedor seccion angosto">
      <h1>Preguntas frecuentes</h1>
      <div className="faq">
        {faq.map(([q, r]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{r}</p>
          </details>
        ))}
      </div>
      <p className="tenue">¿Otra duda? <Link to="/visitanos" className="link">Contactanos</Link>.</p>
    </section>
  )
}
