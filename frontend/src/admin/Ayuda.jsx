import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

// Ayudas del panel: íconos, carteles de "hecho" con botón Deshacer
// y ventanas de confirmación grandes (en lugar de las ventanitas del navegador).

const TRAZOS = {
  inicio: <path d="M3 11 12 4l9 7M5 10v10h14V10M10 20v-5h4v5" />,
  pedidos: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 12h6" /></>,
  entregar: <><path d="M3 9h18v11H3zM3 9l2-5h14l2 5M12 4v5" /><path d="m9 14 2 2 4-4" /></>,
  caja: <><path d="M3 8l9-5 9 5v8l-9 5-9-5V8Z" /><path d="M3 8l9 5 9-5M12 13v8" /></>,
  remera: <path d="M8 3 3 6l2 5 3-1v11h8V10l3 1 2-5-5-3a4 4 0 0 1-8 0Z" />,
  grafico: <><path d="M4 20V4M4 20h16" /><path d="M8 16v-4M12 16V8M16 16v-6" /></>,
  ajustes: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" /></>,
  imprimir: <><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3" /><path d="M7 14h10v7H7z" /></>,
  check: <path d="m5 12 5 5 9-10" />,
  cruz: <path d="M6 6l12 12M18 6 6 18" />,
  whatsapp: <><path d="M4 20l1.5-4A8 8 0 1 1 8 18.5L4 20Z" /><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2L9 9Z" /></>,
  salir: <path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9" />,
  tienda: <><path d="M4 9h16l-1-5H5L4 9Z" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
  lupa: <><circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5" /></>,
  mas: <path d="M12 5v14M5 12h14" />,
  menos: <path d="M5 12h14" />,
  lapiz: <path d="M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4" />,
  basura: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />,
  flecha: <path d="M5 12h14M13 6l6 6-6 6" />,
  volver: <path d="M19 12H5M11 6l-6 6 6 6" />,
  pregunta: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01" /></>,
  moto: <><circle cx="6" cy="17" r="3" /><circle cx="18" cy="17" r="3" /><path d="M6 17h6l3-6h3M9 8h3l3 9" /></>,
  fabrica: <><path d="M3 21V10l5 3V10l5 3V10l5 3V4h3v17H3Z" /><path d="M7 17h2M12 17h2M17 17h1" /></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  ojo: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  local: <><path d="M4 9h16l-1-5H5L4 9Z" /><path d="M5 9v11h14V9" /></>,
}

export function Icono({ n, size = 26 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="icono">
      {TRAZOS[n]}
    </svg>
  )
}

// Explicación corta arriba de cada pantalla
export function Explicacion({ children }) {
  return <p className="explicacion"><Icono n="pregunta" size={24} /><span>{children}</span></p>
}

const Ctx = createContext(null)
export const useAvisos = () => useContext(Ctx)

export function AvisosProvider({ children }) {
  const [aviso, setAviso] = useState(null) // { texto, deshacer }
  const [pregunta, setPregunta] = useState(null) // { titulo, texto, si, no, peligro, resolver }
  const reloj = useRef(0)

  const avisar = useCallback((texto, deshacer) => {
    clearTimeout(reloj.current)
    setAviso({ texto, deshacer, id: Date.now() })
    reloj.current = setTimeout(() => setAviso(null), deshacer ? 8000 : 4000)
  }, [])

  // Devuelve una promesa: true si toca "Sí", false si cancela
  const confirmar = useCallback((opciones) => new Promise((resolver) => setPregunta({ ...opciones, resolver })), [])
  const responder = (r) => { pregunta?.resolver(r); setPregunta(null) }

  useEffect(() => {
    if (!pregunta) return
    const tecla = (e) => { if (e.key === 'Escape') { pregunta.resolver(false); setPregunta(null) } }
    document.addEventListener('keydown', tecla)
    return () => document.removeEventListener('keydown', tecla)
  }, [pregunta])

  return (
    <Ctx.Provider value={{ avisar, confirmar }}>
      {children}

      {aviso && (
        <div className="aviso" role="status" key={aviso.id}>
          <span className="aviso__icono"><Icono n="check" size={22} /></span>
          <span className="aviso__texto">{aviso.texto}</span>
          {aviso.deshacer && (
            <button className="aviso__deshacer" onClick={() => { aviso.deshacer(); setAviso(null) }}>Deshacer</button>
          )}
          <button className="aviso__cerrar" onClick={() => setAviso(null)} aria-label="Cerrar aviso"><Icono n="cruz" size={20} /></button>
        </div>
      )}

      {pregunta && (
        <div className="modal-fondo" onClick={() => responder(false)}>
          <div className="pregunta" role="alertdialog" aria-modal="true" aria-labelledby="pregunta-titulo" onClick={(e) => e.stopPropagation()}>
            <span className={'pregunta__icono' + (pregunta.peligro ? ' pregunta__icono--peligro' : '')}><Icono n={pregunta.peligro ? 'basura' : 'pregunta'} size={34} /></span>
            <h2 id="pregunta-titulo">{pregunta.titulo}</h2>
            {pregunta.texto && <p>{pregunta.texto}</p>}
            <div className="pregunta__botones">
              <button className="btn btn--borde btn--grande" onClick={() => responder(false)} autoFocus>{pregunta.no || 'No, volver'}</button>
              <button className={'btn btn--grande ' + (pregunta.peligro ? 'btn--peligro' : 'btn--rojo')} onClick={() => responder(true)}>{pregunta.si || 'Sí'}</button>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  )
}
