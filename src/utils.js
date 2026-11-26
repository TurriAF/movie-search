// Utilidades puras (sin DOM): fáciles de probar.

/** Retrasa la ejecución hasta que dejan de llegar llamadas durante `ms` milisegundos. */
export function debounce(fn, ms = 300) {
  let timer
  const debounced = (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }
  debounced.cancel = () => clearTimeout(timer)
  return debounced
}

/** 139 → "2 h 19 min" */
export function formatRuntime(minutes) {
  if (!Number.isFinite(minutes) || minutes <= 0) return ''
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (!h) return `${m} min`
  return m ? `${h} h ${m} min` : `${h} h`
}

/** "1999-10-15" → "1999" */
export function yearOf(date) {
  const m = /^(\d{4})/.exec(date || '')
  return m ? m[1] : ''
}

/** "1999-10-15" → "15 oct 1999" */
export function formatDate(date, locale = 'es-ES') {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return ''
  const [y, mo, d] = date.split('-').map(Number)
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(Date.UTC(y, mo - 1, d)))
}

/** 8.437 → "8,4" (una decimal, con coma) · 0 o sin votos → "—" */
export function formatRating(vote, count = 1) {
  if (!Number.isFinite(vote) || vote <= 0 || count === 0) return '—'
  return vote.toFixed(1).replace('.', ',')
}

/** Nivel de la nota para colorearla: alta, media o baja. */
export function ratingLevel(vote) {
  if (!Number.isFinite(vote) || vote <= 0) return 'none'
  if (vote >= 7) return 'high'
  if (vote >= 5.5) return 'mid'
  return 'low'
}

/** Opciones del selector de año: décadas y luego años sueltos, del más reciente al más antiguo. */
export function yearOptions(current = new Date().getFullYear(), from = 1950) {
  const decades = []
  for (let d = Math.floor(current / 10) * 10; d >= from; d -= 10) decades.push({ value: `${d}s`, label: `Años ${String(d).slice(2)}` })
  const years = []
  for (let y = current; y >= from; y--) years.push({ value: String(y), label: String(y) })
  return { decades, years }
}

/** Convierte "1990s" o "1994" en el rango de fechas que espera /discover. */
export function yearRange(value) {
  if (/^\d{4}s$/.test(value || '')) {
    const d = Number(value.slice(0, 4))
    return { gte: `${d}-01-01`, lte: `${d + 9}-12-31` }
  }
  if (/^\d{4}$/.test(value || '')) return { gte: `${value}-01-01`, lte: `${value}-12-31` }
  return null
}

/** Formatea números grandes en español: 1234 → "1234", 12345 → "12.345". */
export const formatCount = (n) => new Intl.NumberFormat('es-ES').format(n || 0)
