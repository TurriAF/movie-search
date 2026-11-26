// Cliente de la API de TMDB (https://developer.themoviedb.org).
import { SORTS } from './state.js'
import { yearRange } from './utils.js'

const BASE = 'https://api.themoviedb.org/3'
const IMG = 'https://image.tmdb.org/t/p'
const KEY = import.meta.env.VITE_TMDB_KEY
const LANG = 'es-ES'

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const cache = new Map()

async function get(path, params = {}, { signal } = {}) {
  if (!KEY) throw new ApiError('Falta la clave de TMDB (VITE_TMDB_KEY).', 0)
  const url = new URL(BASE + path)
  url.search = new URLSearchParams({ api_key: KEY, language: LANG, ...params }).toString()
  const key = url.toString()
  if (cache.has(key)) return cache.get(key)
  let res
  try {
    res = await fetch(key, { signal })
  } catch (e) {
    if (e.name === 'AbortError') throw e
    throw new ApiError('No hay conexión con TMDB. Revisa tu red e inténtalo de nuevo.', 0)
  }
  if (!res.ok) throw new ApiError(res.status === 404 ? 'No encontramos esa película.' : `TMDB respondió con un error (${res.status}).`, res.status)
  const data = await res.json()
  cache.set(key, data)
  return data
}

export const api = {
  genres: () => get('/genre/movie/list').then((d) => d.genres),
  trending: (opts) => get('/trending/movie/week', {}, opts),
  search: (q, page = 1, opts) => get('/search/movie', { query: q, page, include_adult: 'false' }, opts),
  discover({ genero, anio, orden }, page = 1, opts) {
    const params = { page, include_adult: 'false', sort_by: SORTS[orden]?.api || SORTS.popular.api }
    if (genero) params.with_genres = genero
    const r = yearRange(anio)
    if (r) Object.assign(params, { 'primary_release_date.gte': r.gte, 'primary_release_date.lte': r.lte })
    // Las mejor valoradas necesitan un mínimo de votos para no llenarse de rarezas con un solo voto
    if (orden === 'nota') params['vote_count.gte'] = 300
    // Los estrenos recientes: solo hasta hoy (no lo que se estrena dentro de dos años)
    if (orden === 'estreno') {
      params['primary_release_date.lte'] = r?.lte && r.lte < today() ? r.lte : today()
      params['vote_count.gte'] = 20
    }
    return get('/discover/movie', params, opts)
  },
  movie: (id, opts) => get(`/movie/${id}`, { append_to_response: 'videos,credits,watch/providers,similar,release_dates' }, opts),
}

const today = () => new Date().toISOString().slice(0, 10)

/** URL de imagen de TMDB. size: w92, w185, w342, w500, w780, w1280, original */
export const img = (path, size = 'w342') => (path ? `${IMG}/${size}${path}` : null)
export const srcset = (path, sizes = ['w185', 'w342', 'w500']) => (path ? sizes.map((s) => `${IMG}/${s}${path} ${s.slice(1)}w`).join(', ') : null)

/** Elige el mejor tráiler: oficial, en español si lo hay, de YouTube. */
export function pickTrailer(videos = []) {
  const yt = videos.filter((v) => v.site === 'YouTube' && ['Trailer', 'Teaser'].includes(v.type))
  return (
    yt.find((v) => v.type === 'Trailer' && v.official && v.iso_639_1 === 'es') ||
    yt.find((v) => v.type === 'Trailer' && v.iso_639_1 === 'es') ||
    yt.find((v) => v.type === 'Trailer' && v.official) ||
    yt.find((v) => v.type === 'Trailer') ||
    yt[0] ||
    null
  )
}

/** Si no hay tráiler en español, TMDB necesita otra petición en inglés. */
export const trailerFallback = (id, opts) => get(`/movie/${id}/videos`, { language: 'en-US' }, opts).then((d) => d.results)

/** Clasificación por edad en España (si existe). */
export function ageRating(releaseDates) {
  const es = releaseDates?.results?.find((r) => r.iso_3166_1 === 'ES')
  return es?.release_dates?.find((d) => d.certification)?.certification || ''
}
