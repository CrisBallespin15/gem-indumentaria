// Servidor de pagos de prueba de Mercado Pago para la tienda publicada en GitHub Pages.
// La clave va en las variables de entorno del sitio de Netlify (MP_ACCESS_TOKEN, scope Functions).
import { crearServidorMp } from '../../frontend/mp/servidor.js'
import { cabecerasCors } from '../../frontend/mp/logica.js'

let servidor

const leerClave = () => globalThis.Netlify?.env.get('MP_ACCESS_TOKEN') ?? process.env.MP_ACCESS_TOKEN

export default async (req) => {
  const cors = cabecerasCors(req.headers.get('origin'))
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })

  servidor ??= crearServidorMp({ token: leerClave() })
  const url = new URL(req.url)
  const { status, datos } = await servidor.atender({
    metodo: req.method,
    ruta: url.pathname.replace(/^\/api\/mp/, ''),
    query: url.searchParams,
    leerCuerpo: () => req.json(),
    origen: req.headers.get('origin'),
  })
  return Response.json(datos, { status, headers: cors })
}

export const config = { path: '/api/mp/*' }
