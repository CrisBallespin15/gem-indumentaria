import { useEffect, useRef, useState } from 'react'

// Animaciones de la tienda: barra de progreso al scrollear, aparición suave de los bloques,
// contador de números y botón para volver arriba.
// Si la persona tiene activado "reducir movimiento" en su celular o compu, no se anima nada.

export const sinMovimiento = () =>
  typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Cuánto se bajó en la página, de 0 a 1
function progreso() {
  const max = document.documentElement.scrollHeight - window.innerHeight
  return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
}

// Barra fina debajo del encabezado que se llena a medida que se baja en la página
export function BarraProgreso() {
  const barra = useRef(null)
  useEffect(() => {
    let cuadro = 0
    const pintar = () => {
      cuadro = 0
      if (barra.current) barra.current.style.transform = `scaleX(${progreso()})`
    }
    const pedir = () => { if (!cuadro) cuadro = requestAnimationFrame(pintar) }
    pintar()
    window.addEventListener('scroll', pedir, { passive: true })
    window.addEventListener('resize', pedir)
    const ro = new ResizeObserver(pedir)
    ro.observe(document.body)
    return () => {
      window.removeEventListener('scroll', pedir)
      window.removeEventListener('resize', pedir)
      ro.disconnect()
      cancelAnimationFrame(cuadro)
    }
  }, [])
  return <div className="progreso" aria-hidden="true"><span ref={barra} /></div>
}

// true cuando la página ya se bajó más de "desde" píxeles
export function useScrolleado(desde = 8) {
  const [si, setSi] = useState(false)
  useEffect(() => {
    const ver = () => setSi(window.scrollY > desde)
    ver()
    window.addEventListener('scroll', ver, { passive: true })
    return () => window.removeEventListener('scroll', ver)
  }, [desde])
  return si
}

// Bloques que aparecen suave al entrar en pantalla (en todas las páginas de la tienda)
const BLOQUES = [
  '.seccion > h1', '.seccion > h2', '.seccion > p', '.carrusel__cabeza', '.datos__item', '.fila-col',
  '.producto', '.mini-prenda', '.pasos li', '.como .btn', '.faq details', '.caja',
  '.bloque-prendas__titulo', '.para', '.colegio__cabeza', '.tu-lista', '.footer__grid > div',
  '.buscador--simple', '.legales > *', '.codigo', '.linea-tiempo li',
].join(', ')

export function useRevelar() {
  useEffect(() => {
    if (sinMovimiento() || !('IntersectionObserver' in window)) return
    const raiz = document.getElementById('root')

    const io = new IntersectionObserver((entradas) => {
      // los que entran juntos aparecen uno detrás de otro
      entradas.filter((e) => e.isIntersecting).forEach((e, k) => {
        e.target.style.setProperty('--rev-espera', `${Math.min(k, 6) * 75}ms`)
        e.target.classList.add('rev--in')
        io.unobserve(e.target)
      })
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 })

    const preparar = () => {
      raiz.querySelectorAll(`:is(main, .footer) :is(${BLOQUES})`).forEach((el) => {
        if (el.classList.contains('rev')) return
        el.classList.add('rev')
        io.observe(el)
      })
    }
    preparar()
    // las páginas cambian sin recargar: se preparan también los bloques nuevos
    const mo = new MutationObserver(preparar)
    mo.observe(raiz, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [])
}

// Número que cuenta desde 0 cuando aparece en pantalla
export function Contador({ hasta, duracion = 1400 }) {
  const [n, setN] = useState(() => (sinMovimiento() ? hasta : 0))
  const ref = useRef(null)
  useEffect(() => {
    if (sinMovimiento()) return
    let cuadro = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const paso = (t) => {
        const x = Math.min(1, (t - t0) / duracion)
        setN(Math.round(hasta * (1 - Math.pow(1 - x, 3))))
        if (x < 1) cuadro = requestAnimationFrame(paso)
      }
      cuadro = requestAnimationFrame(paso)
    }, { threshold: 0.6 })
    io.observe(ref.current)
    return () => { io.disconnect(); cancelAnimationFrame(cuadro) }
  }, [hasta, duracion])
  return <span ref={ref}>{n}</span>
}

// Botón redondo para volver arriba en páginas largas
export function BotonArriba({ alto }) {
  const visible = useScrolleado(900)
  return (
    <button
      type="button"
      className={'arriba' + (visible ? ' arriba--visible' : '') + (alto ? ' arriba--alto' : '')}
      onClick={() => window.scrollTo({ top: 0, behavior: sinMovimiento() ? 'auto' : 'smooth' })}
      aria-label="Volver arriba"
      tabIndex={visible ? 0 : -1}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  )
}
