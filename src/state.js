// El estado de la app vive en la URL: así cualquier búsqueda o ficha se puede compartir.

export const SORTS = {
  popular: { label: 'Más populares', api: 'popularity.desc' },
  nota: { label: 'Mejor valoradas', api: 'vote_average.desc' },
  estreno: { label: 'Estrenos recientes', api: 'primary_release_date.desc' },
}

export const DEFAULT_STATE = Object.freeze({ view: 'descubrir', q: '', genero: '', anio: '', orden: 'popular', pelicula: null })

/** Lee el estado a partir de un query string ("?q=dune&pelicula=438631"). */
export function parseState(search = '') {
  const p = new URLSearchParams(search)
  const id = Number(p.get('pelicula'))
  const orden = p.get('orden')
  const view = p.get('vista') === 'favoritos' ? 'favoritos' : 'descubrir'
  return {
    view,
    q: (p.get('q') || '').trim().slice(0, 100),
    genero: /^\d+$/.test(p.get('genero') || '') ? p.get('genero') : '',
    anio: /^\d{4}s?$/.test(p.get('anio') || '') ? p.get('anio') : '',
    orden: orden in SORTS ? orden : 'popular',
    pelicula: Number.isInteger(id) && id > 0 ? id : null,
  }
}

/** Convierte el estado en query string, omitiendo los valores por defecto. */
export function serializeState(state) {
  const p = new URLSearchParams()
  if (state.view === 'favoritos') p.set('vista', 'favoritos')
  if (state.q) p.set('q', state.q)
  if (state.genero) p.set('genero', state.genero)
  if (state.anio) p.set('anio', state.anio)
  if (state.orden && state.orden !== 'popular') p.set('orden', state.orden)
  if (state.pelicula) p.set('pelicula', String(state.pelicula))
  const s = p.toString()
  return s ? `?${s}` : ''
}

/** Clave que identifica una lista de resultados (sin la ficha abierta). */
export const listKey = (s) => JSON.stringify([s.view, s.q, s.genero, s.anio, s.orden])
