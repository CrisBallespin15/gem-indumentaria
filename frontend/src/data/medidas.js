// Tablas de talles de ejemplo (en cm). En la versión final se cargan con la moldería real de GEM.

const ORDEN = ['2', '4', '6', '8', '10', '12', '14', '16', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL']

// altura orientativa (cm) para cada talle
export const ALTURA = { '2': 92, '4': 104, '6': 116, '8': 128, '10': 140, '12': 150, '14': 158, '16': 164, S: 168, M: 174, L: 180, XL: 186, XXL: 190, XXXL: 194 }

function serie(inicio, paso, extraAdulto) {
  const out = {}
  ORDEN.forEach((t, i) => {
    out[t] = Math.round(inicio + paso * i + (i >= 8 ? extraAdulto * (i - 7) : 0))
  })
  return out
}

const COLUMNAS = {
  chomba: [['Ancho de pecho', serie(30, 2.5, 1.5)], ['Largo total', serie(38, 3, 1)], ['Ancho de hombros', serie(25, 1.5, 1)]],
  remera: [['Ancho de pecho', serie(30, 2.5, 1.5)], ['Largo total', serie(38, 3, 1)]],
  camisa: [['Ancho de pecho', serie(31, 2.5, 1.5)], ['Largo total', serie(40, 3, 1)], ['Largo de manga', serie(28, 3, 1)]],
  campera: [['Ancho de pecho', serie(34, 2.5, 1.5)], ['Largo total', serie(40, 3, 1)], ['Largo de manga', serie(30, 3, 1)]],
  conjunto: [['Campera: ancho de pecho', serie(33, 2.5, 1.5)], ['Campera: largo', serie(39, 3, 1)], ['Pantalón: cintura (sin estirar)', serie(24, 1.5, 2)], ['Pantalón: largo', serie(52, 6, 1)]],
  pantalon: [['Cintura', serie(25, 1.5, 2)], ['Cadera', serie(30, 2.5, 2)], ['Largo', serie(52, 6, 1)]],
  bermuda: [['Cintura', serie(25, 1.5, 2)], ['Largo', serie(26, 2.5, 1)]],
  pollera: [['Cintura', serie(25, 1.5, 2)], ['Largo', serie(26, 2.5, 1)]],
}

export function tablaDeTalles(tipo, talles) {
  if (tipo === 'medias') {
    return {
      columnas: ['Talle', 'Calzado (número)'],
      filas: talles.map((t) => [t.split(' ')[0], t.match(/\((.*)\)/)?.[1] || '']),
    }
  }
  const cols = COLUMNAS[tipo] || COLUMNAS.remera
  return {
    columnas: ['Talle', 'Altura aprox.', ...cols.map((c) => c[0])],
    filas: talles.map((t) => [t, ALTURA[t] ? `${ALTURA[t]} cm` : '—', ...cols.map((c) => (c[1][t] ? `${c[1][t]} cm` : '—'))]),
  }
}

// Recomienda un talle a partir de la altura y, si se indica, ajusta por contextura
export function recomendarTalle(altura, contextura, tallesDisponibles) {
  const conAltura = tallesDisponibles.filter((t) => ALTURA[t])
  if (!altura || !conAltura.length) return null
  let idx = conAltura.findIndex((t) => ALTURA[t] >= altura - 2)
  if (idx === -1) idx = conAltura.length - 1
  if (contextura === 'robusta') idx = Math.min(idx + 1, conAltura.length - 1)
  if (contextura === 'delgada' && ALTURA[conAltura[idx]] - altura > 5) idx = Math.max(idx - 1, 0)
  return conAltura[idx]
}
