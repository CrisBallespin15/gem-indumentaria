import { useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { useStore } from '../store'
import { Logo } from '../components/Header'

export default function Login() {
  const { login, adminOk, config } = useStore()
  const [u, setU] = useState('')
  const [c, setC] = useState('')
  const [err, setErr] = useState(false)
  if (adminOk) return <Navigate to="/admin" replace />

  return (
    <div className="login">
      <form className="caja login__caja" onSubmit={(e) => { e.preventDefault(); setErr(!login(u, c)) }}>
        <Logo />
        <h1>Administración</h1>
        <label>Usuario<input value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" /></label>
        <label>Clave<input type="password" value={c} onChange={(e) => setC(e.target.value)} autoComplete="current-password" /></label>
        {err && <em className="error">Usuario o clave incorrectos</em>}
        <button className="btn btn--negro btn--ancho">Entrar</button>
        <p className="tenue chico">Demo: usuario <b>{config.usuario}</b> · clave <b>{config.clave}</b></p>
        <Link to="/" className="link chico">← Volver a la tienda</Link>
      </form>
    </div>
  )
}
