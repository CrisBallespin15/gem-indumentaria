// Escudo genérico con las iniciales del colegio (en la versión final va el escudo real)
const PALABRAS_VACIAS = ['de', 'del', 'la', 'el', 'los', 'las', 'y', 'colegio', 'escuela']

export function iniciales(nombre) {
  const limpio = nombre.replace(/\(.*?\)/g, '')
  const letras = limpio.split(/\s+/).filter((w) => w && !PALABRAS_VACIAS.includes(w.toLowerCase())).map((w) => w[0].toUpperCase())
  return letras.slice(0, 2).join('') || nombre[0]
}

export default function Escudo({ colegio, size = 64 }) {
  const c = colegio.color
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 100 115" role="img" aria-label={`Escudo de ${colegio.nombre}`}>
      <path d="M50 4 L94 16 L94 52 C94 82 74 100 50 111 C26 100 6 82 6 52 L6 16 Z" fill={c} stroke="#c9a227" strokeWidth="5" />
      <path d="M50 14 L85 23 L85 52 C85 76 69 91 50 100 C31 91 15 76 15 52 L15 23 Z" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="2" />
      <text x="50" y="58" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontSize="30" fill="#fff">{iniciales(colegio.nombre)}</text>
      <path d="M30 74 L50 88 L70 74" fill="none" stroke="#c9a227" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
