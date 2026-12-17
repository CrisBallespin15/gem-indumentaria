import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import mercadoPagoDev from './mp/plugin-vite.js'

export default defineConfig(({ mode }) => {
  // Solo variables MP_: no llevan VITE_, así que nunca llegan a la página.
  const env = loadEnv(mode, process.cwd(), 'MP_')
  return {
    plugins: [react(), mercadoPagoDev(env.MP_ACCESS_TOKEN)],
    base: './',
  }
})
