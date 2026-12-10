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

// Historial de ventas de ejemplo (pedidos ya entregados de las últimas semanas), para que
// el panel y "Lo más vendido" no arranquen vacíos. Generado siempre igual.
function historial(h) {
  const nombres = ['Carla Medina', 'Jorge Paz', 'Valeria Soria', 'Diego Ruiz', 'Natalia Gómez', 'Hernán Díaz', 'Paola Herrera', 'Sergio Luna']
  const zonas = ['Banda del Río Salí', 'Lastenia', 'Alderetes']
  // cuánto se vende cada tipo de prenda (las chombas y los conjuntos salen más)
  const peso = { chomba: 6, conjunto: 4, pantalon: 3, pollera: 3, remera: 3, bermuda: 2, medias: 2, campera: 1, camisa: 1 }
  const bolsa = SEED_PRODUCTOS.flatMap((p) => Array(peso[p.tipo] || 1).fill(p))
  let r = 11
  const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280
  const out = []
  for (let k = 0; k < 40; k++) {
    const items = []
    const n = 1 + Math.floor(rnd() * 3)
    for (let j = 0; j < n; j++) {
      const p = bolsa[Math.floor(rnd() * bolsa.length)]
      const talles = Object.keys(p.talles)
      if (items.some((i) => i.productId === p.id)) continue
      items.push({ productId: p.id, nombre: p.nombre, colegio: SEED_COLEGIOS.find((c) => c.id === p.colegio).nombre, talle: talles[Math.floor(rnd() * talles.length)], cant: 1 + Math.floor(rnd() * 2), precio: p.precio })
    }
    const subtotal = items.reduce((a, i) => a + i.precio * i.cant, 0)
    const mp = rnd() < 0.6, envio = rnd() < 0.5
    const descuento = mp ? Math.round(subtotal * 0.1) : 0
    const letras = 'ABCDEFGHJKLMNPRSTUVWXYZ'
    out.push({
      numero: 960 + k, codigo: letras[k % letras.length] + letras[(k * 7) % letras.length] + String(10 + ((k * 37) % 90)),
      fecha: h(24 * (40 - k) * 0.5 + 30), estado: 'entregado', entrega: envio ? 'envio' : 'retiro', medioPago: mp ? 'mp_dinero' : 'tarjeta', cuotas: 1,
      cliente: { nombre: nombres[k % nombres.length], celular: `381 555-0${String(200 + k)}`, direccion: envio ? `Calle ${10 + k} n.º ${100 + k * 3}` : '', localidad: zonas[k % zonas.length] },
      items, subtotal, descuento, envio: envio ? 1500 : 0, total: subtotal - descuento + (envio ? 1500 : 0),
    })
  }
  return out
}

// Algunos pedidos para que el panel no arranque vacío
export function seedPedidos() {
  const hoy = new Date()
  const h = (horas) => new Date(hoy.getTime() - horas * 3600e3).toISOString()
  return [
    ...historial(h),
    {
      numero: 1001, codigo: 'KR27', fecha: h(26), estado: 'entregado', entrega: 'envio', medioPago: 'mp_dinero', cuotas: 1,
      cliente: { nombre: 'Lucía Fernández', celular: '381 555-0142', direccion: 'Av. Independencia 450', localidad: 'Banda del Río Salí' },
      items: [
        { productId: 'p13', nombre: 'Chomba blanca con escudo', colegio: 'Colegio Nuestra Señora del Valle', talle: '10', cant: 2, precio: 24500 },
        { productId: 'p14', nombre: 'Bermuda verde', colegio: 'Colegio Nuestra Señora del Valle', talle: '10', cant: 1, precio: 22000 },
      ],
      subtotal: 71000, descuento: 7100, envio: 1500, total: 65400,
    },
    {
      numero: 1002, codigo: 'TB58', fecha: h(5), estado: 'pagado', entrega: 'retiro', medioPago: 'tarjeta', cuotas: 3,
      cliente: { nombre: 'Marcos Rufino', celular: '381 555-0198', direccion: '', localidad: 'Los Ralos' },
      items: [
        { productId: 'p9', nombre: 'Chomba bordó con escudo (1.º grado a 6.º año)', colegio: 'Colegio Inmaculada Concepción', talle: '14', cant: 1, precio: 24500 },
        { productId: 'p10', nombre: 'Pantalón gris', colegio: 'Colegio Inmaculada Concepción', talle: '14', cant: 1, precio: 29000 },
      ],
      subtotal: 53500, descuento: 0, envio: 0, total: 53500,
    },
    {
      numero: 1003, codigo: 'HM41', fecha: h(2), estado: 'pagado', entrega: 'envio', medioPago: 'mp_dinero', cuotas: 1,
      cliente: { nombre: 'Romina Juárez', celular: '381 555-0110', direccion: 'Pasaje Colón 112', localidad: 'Lastenia' },
      items: [
        { productId: 'p4', nombre: 'Conjunto de educación física', colegio: 'Escuela de Comercio', talle: 'M', cant: 1, precio: 46000 },
      ],
      subtotal: 46000, descuento: 4600, envio: 1500, total: 42900,
    },
  ]
}
