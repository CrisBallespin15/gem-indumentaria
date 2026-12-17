// Servidor de Mercado Pago dentro de `npm run dev` (no se publica con la página).
// La clave (MP_ACCESS_TOKEN de frontend/.env.local) vive acá y nunca se manda al navegador.
import { crearServidorMp } from './servidor.js'

export default function mercadoPagoDev(token) {
  const servidor = crearServidorMp({ token })

  return {
    name: 'mercado-pago-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/mp', (req, res) => {
        const url = new URL(req.url, 'http://localhost')
        servidor
          .atender({ metodo: req.method, ruta: url.pathname, query: url.searchParams, leerCuerpo: () => leerJson(req), origen: req.headers.origin })
          .then(({ status, datos }) => {
            res.statusCode = status
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify(datos))
          })
      })
    },
  }
}

function leerJson(req) {
  return new Promise((resolve, reject) => {
    let texto = ''
    req.on('data', (c) => { texto += c })
    req.on('end', () => {
      try {
        resolve(JSON.parse(texto || '{}'))
      } catch (e) {
        reject(e)
      }
    })
    req.on('error', reject)
  })
}
