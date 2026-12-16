import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { SEED_COLEGIOS, SEED_PRODUCTOS, SEED_CONFIG, seedPedidos } from './data/seed'

// En la demo todo se guarda en el navegador (localStorage).
// En la versión final esto lo maneja el backend (Node + Express + MongoDB).
const KEY = 'gem-demo-v6'

function cargar() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* sin almacenamiento disponible */ }
  return null
}

function estadoInicial() {
  return {
    colegios: SEED_COLEGIOS,
    productos: SEED_PRODUCTOS,
    pedidos: seedPedidos(),
    config: SEED_CONFIG,
    carrito: [],
    pedidoFabrica: [], // lo que Gerardo va anotando para pedirle a la fábrica
  }
}

const Ctx = createContext(null)

export function StoreProvider({ children }) {
  const [s, setS] = useState(() => cargar() || estadoInicial())
  const [adminOk, setAdminOk] = useState(() => {
    try { return localStorage.getItem('gem-admin') === '1' } catch { return false }
  })

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* lleno o bloqueado */ }
  }, [s])

  const api = useMemo(() => {
    const upd = (fn) => setS((prev) => fn(structuredClone(prev)))

    return {
      ...s,
      pedidoFabrica: s.pedidoFabrica || [],
      adminOk,
      colegio: (id) => s.colegios.find((c) => c.id === id),
      producto: (id) => s.productos.find((p) => p.id === id),

      // ---------- carrito ----------
      agregar(productId, talle, cant = 1) {
        upd((d) => {
          const it = d.carrito.find((i) => i.productId === productId && i.talle === talle)
          const prod = d.productos.find((p) => p.id === productId)
          const max = prod?.talles[talle] ?? 0
          if (it) it.cant = Math.min(it.cant + cant, max)
          else d.carrito.push({ productId, talle, cant: Math.min(cant, max) })
          return d
        })
      },
      cambiarCant(productId, talle, cant) {
        upd((d) => {
          const prod = d.productos.find((p) => p.id === productId)
          const max = prod?.talles[talle] ?? 0
          d.carrito = d.carrito
            .map((i) => (i.productId === productId && i.talle === talle ? { ...i, cant: Math.max(0, Math.min(cant, max)) } : i))
            .filter((i) => i.cant > 0)
          return d
        })
      },
      vaciarCarrito() { upd((d) => { d.carrito = []; return d }) },

      // Crea el pedido ya pagado y descuenta stock. Devuelve el pedido o un error de stock.
      confirmarPedido(datos) {
        const d = structuredClone(s)
        const faltantes = d.carrito.filter((i) => {
          const p = d.productos.find((x) => x.id === i.productId)
          return !p || (p.talles[i.talle] ?? 0) < i.cant
        })
        if (faltantes.length) return { error: 'stock', faltantes }
        d.carrito.forEach((i) => {
          const p = d.productos.find((x) => x.id === i.productId)
          p.talles[i.talle] -= i.cant
        })
        const numero = Math.max(1000, ...d.pedidos.map((x) => x.numero)) + 1
        const pedido = { ...datos, numero, codigo: generarCodigo(d.pedidos), fecha: new Date().toISOString(), estado: 'pagado' }
        d.pedidos.unshift(pedido)
        d.carrito = []
        setS(d)
        return pedido
      },

      // ---------- admin ----------
      login(usuario, clave) {
        const ok = usuario.trim().toLowerCase() === s.config.usuario && clave === s.config.clave
        if (ok) { setAdminOk(true); try { localStorage.setItem('gem-admin', '1') } catch { /* */ } }
        return ok
      },
      logout() { setAdminOk(false); try { localStorage.removeItem('gem-admin') } catch { /* */ } },

      cambiarEstado(numero, estado) {
        upd((d) => {
          const ped = d.pedidos.find((x) => x.numero === numero)
          if (ped) {
            // si se cancela, el stock vuelve a la tienda
            if (estado === 'cancelado' && ped.estado !== 'cancelado') {
              ped.items.forEach((i) => {
                const p = d.productos.find((x) => x.id === i.productId)
                if (p && p.talles[i.talle] !== undefined) p.talles[i.talle] += i.cant
              })
            }
            ped.estado = estado
            if (estado === 'entregado') ped.entregadoEn = new Date().toISOString()
          }
          return d
        })
      },

      guardarProducto(prod) {
        upd((d) => {
          const i = d.productos.findIndex((x) => x.id === prod.id)
          if (i >= 0) d.productos[i] = prod
          else d.productos.push({ ...prod, id: 'p' + Date.now().toString(36) })
          return d
        })
      },
      borrarProducto(id) { upd((d) => { d.productos = d.productos.filter((x) => x.id !== id); return d }) },
      sumarStock(id, talle, cant) {
        upd((d) => {
          const p = d.productos.find((x) => x.id === id)
          if (p) p.talles[talle] = Math.max(0, (p.talles[talle] || 0) + cant)
          return d
        })
      },

      // ---------- pedido para la fábrica (lo arma Gerardo a mano) ----------
      // Pone la cantidad exacta de un talle; con 0 lo saca del pedido.
      ponerEnFabrica(productId, talle, cant) {
        upd((d) => {
          d.pedidoFabrica ||= []
          const n = Math.max(0, Number(cant) || 0)
          const it = d.pedidoFabrica.find((i) => i.productId === productId && i.talle === talle)
          if (it) it.cant = n
          else if (n > 0) d.pedidoFabrica.push({ productId, talle, cant: n })
          d.pedidoFabrica = d.pedidoFabrica.filter((i) => i.cant > 0)
          return d
        })
      },
      // Reemplaza todo el pedido (sirve para vaciarlo y para Deshacer)
      reemplazarFabrica(lista) { upd((d) => { d.pedidoFabrica = structuredClone(lista); return d }) },

      guardarColegio(col) {
        upd((d) => {
          const i = d.colegios.findIndex((x) => x.id === col.id)
          if (i >= 0) d.colegios[i] = col
          else d.colegios.push({ ...col, id: slug(col.nombre) + '-' + Date.now().toString(36).slice(-3) })
          return d
        })
      },
      borrarColegio(id) {
        upd((d) => {
          d.colegios = d.colegios.filter((x) => x.id !== id)
          d.productos = d.productos.filter((x) => x.colegio !== id)
          return d
        })
      },

      guardarConfig(cfg) { upd((d) => { d.config = { ...d.config, ...cfg }; return d }) },
      reiniciarDemo() { setS(estadoInicial()) },
    }
  }, [s, adminOk])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)

// ---------- utilidades ----------
const LETRAS = 'ABCDEFGHJKLMNPRSTUVWXYZ' // sin I, O ni Q para no confundir con números

function generarCodigo(pedidos) {
  const usados = new Set(pedidos.map((p) => p.codigo))
  let c
  do {
    c = LETRAS[rnd(LETRAS.length)] + LETRAS[rnd(LETRAS.length)] + String(rnd(90) + 10)
  } while (usados.has(c))
  return c
}
const rnd = (n) => Math.floor(Math.random() * n)

export const slug = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const pesos = (n) => '$' + Math.round(n).toLocaleString('es-AR')

export const MEDIOS = {
  mp_dinero: 'Mercado Pago (dinero en cuenta / transferencia)',
  tarjeta: 'Tarjeta de débito o crédito',
}

export const ESTADOS = {
  pagado: 'Pagado — a preparar',
  preparado: 'Preparado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
}

export function stockTotal(p) {
  return Object.values(p.talles).reduce((a, b) => a + b, 0)
}

// Fecha estimada de entrega o retiro según el horario de corte
export function fechaEntrega(fechaPedido, horaCorte) {
  const f = new Date(fechaPedido)
  const d = new Date(f)
  d.setDate(d.getDate() + (f.getHours() < horaCorte ? 1 : 2))
  if (d.getDay() === 0) d.setDate(d.getDate() + 1) // domingo → lunes
  return d
}

export const fechaLarga = (d) => new Date(d).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
export const fechaCorta = (d) => new Date(d).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

export function calcularTotales(items, medioPago, entrega, config) {
  const subtotal = items.reduce((a, i) => a + i.precio * i.cant, 0)
  const descuento = medioPago === 'mp_dinero' ? Math.round((subtotal * config.descuentoTransferencia) / 100) : 0
  const envio = entrega === 'envio' && items.length ? config.costoEnvio : 0
  return { subtotal, descuento, envio, total: subtotal - descuento + envio }
}
