// Dibujo plano de la prenda. Se usa cuando el producto todavía no tiene foto cargada.

function oscurecer(hex, f = 0.25) {
  const n = parseInt(hex.slice(1), 16)
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * (1 - f)))
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('')
}
const claro = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 200
}

export default function Prenda({ tipo, color = '#ffffff', className }) {
  const borde = claro(color) ? '#9aa0a6' : oscurecer(color, 0.35)
  const detalle = claro(color) ? '#c9cdd1' : oscurecer(color, 0.2)
  const sw = { fill: color, stroke: borde, strokeWidth: 2.5, strokeLinejoin: 'round' }
  const ln = { fill: 'none', stroke: detalle, strokeWidth: 2, strokeLinecap: 'round' }

  let cuerpo
  switch (tipo) {
    case 'chomba':
    case 'remera':
    case 'camisa':
      cuerpo = (
        <>
          <path {...sw} d="M70 38 L52 44 L24 74 L42 94 L58 80 L58 166 L142 166 L142 80 L158 94 L176 74 L148 44 L130 38 Q100 56 70 38 Z" />
          {tipo !== 'remera' && <path {...sw} d="M70 38 L84 56 L100 46 L116 56 L130 38 Q100 50 70 38 Z" />}
          {tipo === 'remera' && <path {...ln} d="M74 40 Q100 58 126 40" />}
          {tipo === 'chomba' && <><path {...ln} d="M100 48 L100 84" /><circle cx="100" cy="64" r="2.4" fill={detalle} /><circle cx="100" cy="76" r="2.4" fill={detalle} /></>}
          {tipo === 'camisa' && <><path {...ln} d="M100 48 L100 166" />{[70, 92, 114, 136, 156].map((y) => <circle key={y} cx="106" cy={y} r="2.2" fill={detalle} />)}</>}
          {tipo !== 'remera' && <rect x="118" y="78" width="12" height="14" rx="2" fill={detalle} opacity=".7" />}
          <path {...ln} d="M42 94 L58 80 M158 94 L142 80" />
        </>
      )
      break
    case 'campera':
      cuerpo = (
        <>
          <path {...sw} d="M70 34 L48 42 L30 110 L32 160 L52 160 L56 92 L58 168 L142 168 L144 92 L148 160 L168 160 L170 110 L152 42 L130 34 Q100 46 70 34 Z" />
          <path {...sw} d="M72 34 Q100 22 128 34 L124 44 Q100 36 76 44 Z" />
          <path {...ln} d="M100 40 L100 168" />
          <path {...ln} d="M68 128 L88 128 M112 128 L132 128" />
          <path {...ln} d="M58 160 L142 160" />
        </>
      )
      break
    case 'pantalon':
      cuerpo = (
        <>
          <path {...sw} d="M62 28 L138 28 L146 176 L110 176 L100 74 L90 176 L54 176 Z" />
          <path {...ln} d="M62 40 L138 40" />
          <path {...ln} d="M100 40 L100 70" />
          <path {...ln} d="M70 48 Q78 62 90 50 M130 48 Q122 62 110 50" />
        </>
      )
      break
    case 'bermuda':
      cuerpo = (
        <>
          <path {...sw} d="M58 44 L142 44 L154 136 L110 140 L100 92 L90 140 L46 136 Z" />
          <path {...ln} d="M58 56 L142 56" />
          <path {...ln} d="M100 56 L100 88" />
          <path {...ln} d="M66 64 Q76 78 88 66 M134 64 Q124 78 112 66" />
        </>
      )
      break
    case 'pollera':
      cuerpo = (
        <>
          <path {...sw} d="M64 44 L136 44 L162 140 L38 140 Z" />
          <path {...ln} d="M64 56 L136 56" />
          {[72, 88, 100, 112, 128].map((x, i) => <path key={i} {...ln} d={`M${x + (x - 100) * 0.05} 58 L${x + (x - 100) * 0.55} 138`} />)}
        </>
      )
      break
    case 'conjunto':
      cuerpo = (
        <g>
          <g transform="translate(-34 -6) scale(.72)">
            <path {...sw} d="M70 34 L48 42 L30 110 L32 160 L52 160 L56 92 L58 168 L142 168 L144 92 L148 160 L168 160 L170 110 L152 42 L130 34 Q100 46 70 34 Z" />
            <path {...sw} d="M72 34 Q100 22 128 34 L124 44 Q100 36 76 44 Z" />
            <path {...ln} d="M100 40 L100 168" />
            <path stroke="#fff" strokeWidth="4" opacity=".8" d="M40 100 L34 156 M160 100 L166 156" />
          </g>
          <g transform="translate(82 34) scale(.66)">
            <path {...sw} d="M62 28 L138 28 L146 176 L110 176 L100 74 L90 176 L54 176 Z" />
            <path {...ln} d="M62 40 L138 40" />
            <path stroke="#fff" strokeWidth="4" opacity=".8" d="M60 60 L56 170 M140 60 L144 170" />
          </g>
        </g>
      )
      break
    case 'medias':
      cuerpo = (
        <>
          <path {...sw} d="M70 30 L104 30 L104 118 Q104 132 118 138 L146 150 Q162 158 156 172 Q150 182 134 178 L86 164 Q70 158 70 140 Z" />
          <path {...ln} d="M70 42 L104 42 M70 50 L104 50" />
        </>
      )
      break
    default:
      cuerpo = <rect {...sw} x="50" y="40" width="100" height="120" rx="10" />
  }

  return (
    <svg className={className} viewBox="0 0 200 200" role="img" aria-label={tipo}>
      {cuerpo}
    </svg>
  )
}
