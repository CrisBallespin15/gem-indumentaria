// Datos de ejemplo para la demo. Los precios, colores y prendas son ilustrativos:
// en la versión final se cargan desde el panel de administrador.

export const TALLES_NINO = ['4', '6', '8', '10', '12', '14', '16']
export const TALLES_ADULTO = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL']
export const TALLES_TODOS = [...TALLES_NINO, ...TALLES_ADULTO]
export const TALLES_MEDIAS = ['1 (27-30)', '2 (31-34)', '3 (35-38)', '4 (39-42)']

export const TIPOS = {
  chomba: 'Chomba',
  remera: 'Remera',
  camisa: 'Camisa',
  pantalon: 'Pantalón',
  bermuda: 'Bermuda',
  pollera: 'Pollera pantalón',
  campera: 'Campera',
  conjunto: 'Conjunto de educación física',
  medias: 'Medias / soquetes',
}

// Para quién es cada prenda. "unisex" se muestra tanto en Varones como en Mujeres.
export const PARA = { varones: 'Varones', mujeres: 'Mujeres', unisex: 'Varones y mujeres', jardin: 'Jardín' }

// Prendas cargadas antes de existir el campo "para": se deduce por el tipo y el nombre.
export function paraDe(p) {
  if (p.para) return p.para
  const n = (p.nombre || '').toLowerCase()
  if (n.includes('jardín') || n.includes('jardin')) return 'jardin'
  if (p.tipo === 'pollera') return 'mujeres'
  if (p.tipo === 'pantalon' || p.tipo === 'bermuda') return 'varones'
  return 'unisex'
}

function talles(lista, base, min, agotar) {
  const t = {}
  lista.forEach((k, i) => {
    // variación simple para que no todos los talles tengan el mismo stock
    const s = Math.max(0, base - ((i * 7) % 11) - (agotar && i === 2 ? base : 0))
    t[k] = s
  })
  return { talles: t, stockMin: min }
}

export const SEED_COLEGIOS = [
  { id: 'comercio', nombre: 'Escuela de Comercio', localidad: 'Banda del Río Salí', nivel: 'Secundario', color: '#1f3a8a', color2: '#f2f2f2' },
  { id: 'inmaculada', nombre: 'Colegio Inmaculada Concepción', localidad: 'Banda del Río Salí', nivel: 'Jardín · Primario · Secundario', color: '#7a1630', color2: '#ffffff' },
  { id: 'valle', nombre: 'Colegio Nuestra Señora del Valle', localidad: 'Banda del Río Salí', nivel: 'Primario · Secundario', color: '#0f5a3c', color2: '#ffffff' },
  { id: 'santarita', nombre: 'Colegio Santa Rita', localidad: 'Banda del Río Salí', nivel: 'Primario · Secundario', color: '#3a2a6b', color2: '#ffffff' },
  { id: 'rpp-primaria', nombre: 'Escuela Ramón Paz Posse (primaria)', localidad: 'Banda del Río Salí', nivel: 'Primario', color: '#0e6e8c', color2: '#ffffff' },
  { id: 'rpp-secundaria', nombre: 'Escuela Ramón Paz Posse (secundaria)', localidad: 'Banda del Río Salí', nivel: 'Secundario', color: '#14213d', color2: '#ffffff' },
]

let n = 0
const p = (colegio, tipo, nombre, precio, color, lista, base = 40, min = 15, extra = {}) => ({
  id: `p${++n}`,
  colegio,
  tipo,
  nombre,
  precio,
  color,
  imagen: null,
  descripcion: extra.descripcion || '',
  ...talles(lista, base, min, n % 4 === 1),
})

const PRODUCTOS = [
  p('comercio', 'chomba', 'Chomba piqué con escudo', 24500, '#ffffff', [...TALLES_NINO.slice(4), ...TALLES_ADULTO]),
  p('comercio', 'pantalon', 'Pantalón de vestir azul', 29000, '#1f3a8a', [...TALLES_NINO.slice(4), ...TALLES_ADULTO]),
  p('comercio', 'pollera', 'Pollera pantalón azul', 27500, '#1f3a8a', [...TALLES_NINO.slice(4), 'S', 'M', 'L', 'XL']),
  p('comercio', 'conjunto', 'Conjunto de educación física', 46000, '#1f3a8a', [...TALLES_NINO.slice(4), ...TALLES_ADULTO], 30, 10),
  p('comercio', 'medias', 'Soquetes de gimnasia (par)', 3500, '#ffffff', TALLES_MEDIAS, 80, 20),

  p('inmaculada', 'chomba', 'Chomba amarilla, jardín sala de 3', 21000, '#f2c230', ['2', '4'], 25, 8),
  p('inmaculada', 'chomba', 'Chomba celeste, jardín sala de 4', 21000, '#6fb7e8', ['4', '6'], 25, 8),
  p('inmaculada', 'chomba', 'Chomba verde, jardín sala de 5', 21000, '#5fae6b', ['4', '6'], 25, 8),
  p('inmaculada', 'chomba', 'Chomba bordó con escudo (1.º grado a 6.º año)', 24500, '#7a1630', TALLES_TODOS),
  p('inmaculada', 'pantalon', 'Pantalón gris', 29000, '#8a8d91', TALLES_TODOS),
  p('inmaculada', 'pollera', 'Pollera pantalón gris', 27500, '#8a8d91', [...TALLES_NINO, 'S', 'M', 'L', 'XL']),
  p('inmaculada', 'conjunto', 'Conjunto de educación física bordó', 46000, '#7a1630', TALLES_TODOS, 30, 10),

  p('valle', 'chomba', 'Chomba blanca con escudo', 24500, '#ffffff', TALLES_TODOS),
  p('valle', 'bermuda', 'Bermuda verde', 22000, '#0f5a3c', TALLES_NINO),
  p('valle', 'pollera', 'Pollera pantalón verde', 27500, '#0f5a3c', [...TALLES_NINO, 'S', 'M', 'L']),
  p('valle', 'pantalon', 'Pantalón verde', 29000, '#0f5a3c', [...TALLES_NINO.slice(3), ...TALLES_ADULTO]),
  p('valle', 'campera', 'Campera de abrigo verde', 52000, '#0f5a3c', TALLES_TODOS, 25, 8),
  p('valle', 'conjunto', 'Conjunto de educación física', 46000, '#0f5a3c', TALLES_TODOS, 30, 10),
  p('valle', 'medias', 'Soquetes de gimnasia (par)', 3500, '#ffffff', TALLES_MEDIAS, 80, 20),

  p('santarita', 'chomba', 'Chomba violeta con escudo', 24500, '#3a2a6b', TALLES_TODOS),
  p('santarita', 'pantalon', 'Pantalón gris', 29000, '#8a8d91', [...TALLES_NINO.slice(2), ...TALLES_ADULTO]),
  p('santarita', 'pollera', 'Pollera pantalón gris', 27500, '#8a8d91', [...TALLES_NINO, 'S', 'M', 'L']),
  p('santarita', 'conjunto', 'Conjunto de educación física', 46000, '#3a2a6b', TALLES_TODOS, 30, 10),

  p('rpp-primaria', 'remera', 'Remera celeste con escudo', 18500, '#0e6e8c', TALLES_NINO),
  p('rpp-primaria', 'bermuda', 'Bermuda azul', 22000, '#14213d', TALLES_NINO),
  p('rpp-primaria', 'pollera', 'Pollera pantalón azul', 27500, '#14213d', TALLES_NINO),
  p('rpp-primaria', 'conjunto', 'Conjunto de educación física', 42000, '#0e6e8c', TALLES_NINO, 30, 10),

  p('rpp-secundaria', 'chomba', 'Chomba blanca con escudo', 24500, '#ffffff', [...TALLES_NINO.slice(4), ...TALLES_ADULTO]),
  p('rpp-secundaria', 'pantalon', 'Pantalón azul', 29000, '#14213d', [...TALLES_NINO.slice(4), ...TALLES_ADULTO]),
  p('rpp-secundaria', 'campera', 'Campera de abrigo azul', 52000, '#14213d', [...TALLES_NINO.slice(4), ...TALLES_ADULTO], 25, 8),
  p('rpp-secundaria', 'conjunto', 'Conjunto de educación física', 46000, '#14213d', [...TALLES_NINO.slice(4), ...TALLES_ADULTO], 30, 10),

  p('inmaculada', 'conjunto', 'Conjunto de jardín (buzo y pantalón)', 38000, '#7a1630', ['2', '4', '6'], 20, 6),
  p('inmaculada', 'pollera', 'Pollera escocesa (mujeres, 1.º grado a 6.º año)', 31000, '#7a1630', [...TALLES_NINO, 'S', 'M', 'L'], 25, 8),
]

export const SEED_PRODUCTOS = PRODUCTOS.map((x) => ({ ...x, para: paraDe(x) }))

export const SEED_CONFIG = {
  descuentoTransferencia: 10,
  costoEnvio: 1500,
  horaCorte: 18,
  zonasEnvio: ['Banda del Río Salí', 'Lastenia', 'Alderetes'],
  whatsapp: '5493810000000',
  usuario: 'gem',
  clave: 'gem2026',
}

// Pedidos de ejemplo de los últimos 30 días, para que el panel y el resumen tengan datos.
// Siempre se generan iguales (generador pseudoaleatorio con semilla fija).
function generador(semilla) {
  let a = semilla
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const NOMBRES = ['Lucía', 'Marcos', 'Romina', 'Carla', 'Diego', 'Silvia', 'Gabriela', 'Jorge', 'Natalia', 'Patricia', 'Ramón', 'Mónica', 'Verónica', 'Hugo', 'Claudia', 'Sergio', 'Andrea', 'Rosa', 'Daniel', 'Mariela']
const APELLIDOS = ['Fernández', 'Rufino', 'Juárez', 'Paz', 'Medina', 'Albornoz', 'Herrera', 'Díaz', 'Costilla', 'Ledesma', 'Robles', 'Gómez', 'Acosta', 'Villagra', 'Soria', 'Ibáñez']
const CALLES = ['Av. Independencia', 'Belgrano', 'San Martín', 'Pasaje Colón', 'Sarmiento', 'Rivadavia', 'Mitre', '25 de Mayo']
const LETRAS = 'ABCDEFGHJKLMNPRSTUVWXYZ'
const PESO = { chomba: 6, conjunto: 4, pantalon: 3, pollera: 3, remera: 3, bermuda: 2, medias: 2, campera: 1, camisa: 1 }

export function seedPedidos() {
  const r = generador(20261210)
  const elegir = (l) => l[Math.floor(r() * l.length)]
  const ahora = new Date()
  const pedidos = []
  const usados = new Set()

  for (let dia = 29; dia >= 0; dia--) {
    // las ventas crecen a medida que se acerca el inicio de clases
    const cantidad = Math.floor(r() * 3) + (dia < 10 ? 3 : dia < 20 ? 2 : 1)
    for (let k = 0; k < cantidad; k++) {
      const f = new Date(ahora)
      f.setDate(f.getDate() - dia)
      f.setHours(9 + Math.floor(r() * 13), Math.floor(r() * 60), 0, 0)
      if (f > ahora) continue
      if (f.getDay() === 0) continue // domingo no se vende

      const items = []
      const n = 1 + Math.floor(r() * 3)
      const colegio = elegir(SEED_COLEGIOS)
      // las chombas y los conjuntos salen más que el resto
      const prendas = SEED_PRODUCTOS.filter((p) => p.colegio === colegio.id).flatMap((p) => Array(PESO[p.tipo] || 1).fill(p))
      for (let j = 0; j < n; j++) {
        const p = elegir(prendas)
        const talle = elegir(Object.keys(p.talles))
        const ya = items.find((x) => x.productId === p.id && x.talle === talle)
        if (ya) { ya.cant++; continue }
        items.push({ productId: p.id, nombre: p.nombre, colegio: colegio.nombre, talle, cant: 1 + (r() < 0.2 ? 1 : 0), precio: p.precio })
      }

      const medioPago = r() < 0.6 ? 'mp_dinero' : 'tarjeta'
      const entrega = r() < 0.55 ? 'envio' : 'retiro'
      const subtotal = items.reduce((a, i) => a + i.precio * i.cant, 0)
      const descuento = medioPago === 'mp_dinero' ? Math.round(subtotal * 0.1) : 0
      const envio = entrega === 'envio' ? 1500 : 0

      // estado según la antigüedad del pedido
      const horas = (ahora - f) / 3600e3
      let estado = 'entregado'
      if (horas < 30) estado = r() < 0.5 ? 'pagado' : 'preparado'
      if (horas < 12) estado = 'pagado'
      if (horas > 30 && r() < 0.05) estado = 'cancelado'

      let codigo
      do { codigo = elegir(LETRAS) + elegir(LETRAS) + String(10 + Math.floor(r() * 90)) } while (usados.has(codigo))
      usados.add(codigo)

      pedidos.push({
        codigo, fecha: f.toISOString(), estado, entrega, medioPago,
        cuotas: medioPago === 'tarjeta' ? elegir([1, 1, 3, 6]) : 1,
        cliente: {
          nombre: `${elegir(NOMBRES)} ${elegir(APELLIDOS)}`,
          celular: `381 ${500 + Math.floor(r() * 400)}-${String(Math.floor(r() * 10000)).padStart(4, '0')}`,
          direccion: entrega === 'envio' ? `${elegir(CALLES)} ${100 + Math.floor(r() * 900)}` : '',
          localidad: entrega === 'envio' ? elegir(SEED_CONFIG.zonasEnvio) : '',
        },
        items, subtotal, descuento, envio, total: subtotal - descuento + envio,
        ...(estado === 'entregado' ? { entregadoEn: new Date(f.getTime() + 22 * 3600e3).toISOString() } : {}),
      })
    }
  }

  pedidos.sort((a, b) => a.fecha.localeCompare(b.fecha))
  pedidos.forEach((p, i) => { p.numero = 1001 + i })
  return pedidos.reverse() // el más nuevo primero
}
