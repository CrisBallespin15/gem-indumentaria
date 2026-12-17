import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { StoreProvider } from './store'
import App from './App'
import './styles.css'
import { preferenciaDeLaVuelta, CLAVE_VOLVIO } from './vueltaMp'

// Si venimos de Mercado Pago, se anota el pago, se limpia la dirección y se sigue en #/pago.
const volvioDe = preferenciaDeLaVuelta(location.search)
if (volvioDe) {
  try { sessionStorage.setItem(CLAVE_VOLVIO, volvioDe) } catch { /* sin sessionStorage: se arma un pago nuevo */ }
  history.replaceState(null, '', location.pathname + '#/pago')
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <StoreProvider>
        <App />
      </StoreProvider>
    </HashRouter>
  </StrictMode>,
)
