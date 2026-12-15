import { useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { useStore } from '../store'
import { Logo } from '../components/Header'

export default function Login() {
  const { login, adminOk, config } = useStore()
  const [u, setU] = useState('')
  const [c, setC] = useState('')
  const [err, setErr] = useState(false)
  const [ver, setVer] = useState(false)
  if (adminOk) return <Navigate to="/admin" replace />

  return (
    <div className="login">
      <form className="caja login__caja admin-letra" onSubmit={(e) => { e.preventDefault(); setErr(!login(u, c)) }}>
        <Logo />
        <h1>Panel de la tienda</h1>
        <p className="tenue">Escribí tu usuario y tu clave para entrar.</p>
        <label>Usuario<input value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" /></label>
        <label>Clave<input type={ver ? 'text' : 'password'} value={c} onChange={(e) => setC(e.target.value)} autoComplete="current-password" /></label>
        <label className="check"><input type="checkbox" checked={ver} onChange={(e) => setVer(e.target.checked)} /> Mostrar la clave</label>
        {err && <em className="error">El usuario o la clave no son correctos. Probá de nuevo.</em>}
        <button className="btn btn--rojo btn--ancho btn--grande">Entrar</button>
        <p className="tenue chico">Demo: usuario <b>{config.usuario}</b> · clave <b>{config.clave}</b></p>
        <Link to="/" className="link chico">← Volver a la tienda</Link>
      </form>
    </div>
  )
}
