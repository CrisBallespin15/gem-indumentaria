import { Link } from 'react-router-dom'
import { useStore, pesos } from '../store'
import { Icono } from './Ayuda'
import { contarBajos } from './AdminLayout'

function saludo() {
  const h = new Date().getHours()
  return h < 13 ? 'Buen día' : h < 20 ? 'Buenas tardes' : 'Buenas noches'
}

// Pantalla de entrada: botones grandes con lo que se hace todos los días
export default function Inicio() {
  const { pedidos, productos, config, pedidoFabrica } = useStore()
  const aPreparar = pedidos.filter((p) => p.estado === 'pagado').length
  const listos = pedidos.filter((p) => p.estado === 'preparado').length
  const bajos = contarBajos(productos)
  const hoy = new Date().toDateString()
  const ventasHoy = pedidos.filter((p) => p.estado !== 'cancelado' && new Date(p.fecha).toDateString() === hoy)
  const fecha = new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })

  const tarjetas = [
    { to: '/admin/pedidos', ic: 'pedidos', titulo: 'Preparar pedidos', n: aPreparar,
      texto: aPreparar ? `${aPreparar} ${aPreparar === 1 ? 'pedido nuevo espera' : 'pedidos nuevos esperan'} que los prepares` : 'No hay pedidos nuevos', urgente: aPreparar > 0 },
    { to: '/admin/entregar', ic: 'entregar', titulo: 'Entregar un pedido', n: listos,
      texto: 'Vino alguien a retirar o volvió el cadete' },
    { to: '/admin/hay', ic: 'ojo', titulo: 'Ver lo que hay',
      texto: `${productos.reduce((a, p) => a + Object.values(p.talles).reduce((x, y) => x + y, 0), 0).toLocaleString('es-AR')} prendas para vender por internet` },
    { to: '/admin/stock', ic: 'caja', titulo: 'Cargar mercadería', n: bajos, amarilla: true,
      texto: bajos ? `${bajos} ${bajos === 1 ? 'talle se está acabando' : 'talles se están acabando'}` : 'Trajiste prendas de la fábrica' },
    { to: '/admin/fabrica', ic: 'fabrica', titulo: 'Pedido a la fábrica',
      texto: pedidoFabrica.length ? `Tenés ${pedidoFabrica.reduce((a, i) => a + i.cant, 0)} prendas anotadas` : 'Anotá qué prendas y talles querés pedir' },
    { to: '/admin/productos', ic: 'remera', titulo: 'Colegios y prendas', texto: 'Agregar o cambiar prendas, fotos y precios' },
    { to: '/admin/resumen', ic: 'grafico', titulo: 'Ver las ventas', texto: 'Cuánto se vendió y qué sale más' },
    { to: '/admin/config', ic: 'ajustes', titulo: 'Ajustes', texto: 'Descuento, envío y horario de corte' },
  ]

  return (
    <div className="inicio-admin">
      <header className="inicio-admin__cabeza">
        <p className="inicio-admin__fecha">{fecha}</p>
        <h1>{saludo()}. ¿Qué querés hacer?</h1>
        <p className="inicio-admin__hoy">
          Hoy entraron <b>{ventasHoy.length} {ventasHoy.length === 1 ? 'pedido' : 'pedidos'}</b> por <b>{pesos(ventasHoy.reduce((a, p) => a + p.total, 0))}</b>.
          {' '}Lo que se paga antes de las {config.horaCorte} hs se entrega mañana.
        </p>
      </header>

      <div className="mosaico">
        {tarjetas.map((t) => (
          <Link key={t.to} to={t.to} className={'baldosa' + (t.urgente ? ' baldosa--urgente' : '')}>
            <span className="baldosa__icono"><Icono n={t.ic} size={34} /></span>
            <span className="baldosa__titulo">{t.titulo}</span>
            <span className="baldosa__texto">{t.texto}</span>
            {t.n > 0 && <span className={'baldosa__n' + (t.amarilla ? ' baldosa__n--amarilla' : '')}>{t.n}</span>}
            <span className="baldosa__ir"><Icono n="flecha" size={24} /></span>
          </Link>
        ))}
      </div>
    </div>
  )
}
