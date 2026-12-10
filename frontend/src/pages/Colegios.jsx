import { useState } from 'react'
import { useStore } from '../store'
import EtiquetaColegio from '../components/EtiquetaColegio'
import { filtrarColegios } from '../components/BuscadorColegio'

export default function Colegios() {
  const { colegios } = useStore()
  const [q, setQ] = useState('')
  const lista = filtrarColegios(colegios, q)

  return (
    <section className="contenedor seccion">
      <h1>Elegí el colegio</h1>
      <div className="buscador buscador--simple">
        <label htmlFor="filtro" className="buscador__label">Buscar por nombre</label>
        <input id="filtro" type="search" placeholder="Por ejemplo: Santa Rita" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="grilla-colegios">
        {lista.map((c) => <EtiquetaColegio key={c.id} colegio={c} />)}
      </div>
      {!lista.length && <p className="aclaracion">No encontramos ese colegio. Probá con otra palabra, o consultá en el local de Belgrano 93.</p>}
    </section>
  )
}
