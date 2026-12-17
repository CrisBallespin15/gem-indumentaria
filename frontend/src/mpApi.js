// Dónde está el servidor de pagos de prueba.
// En la compu (npm run dev) es el mismo servidor de Vite: /api/mp.
// En GitHub Pages, el workflow pone VITE_MP_API con la dirección del sitio de Netlify.
export const MP_API = (import.meta.env.VITE_MP_API || '').replace(/\/$/, '') + '/api/mp'
