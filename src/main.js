import '@fontsource-variable/big-shoulders-display'
import '@fontsource-variable/dm-sans'
import './styles/tokens.css'
import './styles/base.css'
import './styles/components.css'

import { api } from './api.js'
import { $, h, icons } from './dom.js'
import { createFavorites } from './favorites.js'
import { parseState, serializeState, listKey, SORTS } from './state.js'
import { debounce, formatCount } from './utils.js'
import { card } from './ui/card.js'
import { renderHero, renderRail } from './ui/hero.js'
import { renderChips, renderFilters } from './ui/filters.js'
import { openDetail } from './ui/detail.js'
import { skeletons, empty, error } from './ui/states.js'

const favorites = createFavorites()
const els = {
  q: $('#q'),
  form: $('#searchForm'),
  hero: $('#hero'),
  rail: $('#rail'),
  title: $('#listTitle'),
  meta: $('#listMeta'),
  filters: $('#filters'),
  chips: $('#chips'),
  grid: $('#resultados'),
  more: $('#more'),
  detail: $('#detail'),
  favBtn: $('#favBtn'),
  favCount: $('#favCount'),
  themeBtn: $('#themeBtn'),
}

let state = parseState(location.search)
let genres = []
let genresById = new Map()
const list = { key: null, page: 0, totalPages: 0, total: 0, items: [], loading: false, controller: null }

// ---------- Navegación (el estado vive en la URL) ----------
function navigate(patch, { replace = false } = {}) {
  state = { ...state, ...patch }
  const url = location.pathname + serializeState(state)
  history[replace ? 'replaceState' : 'pushState']({ butaca: true }, '', url)
  apply()
}

addEventListener('popstate', () => {
  state = parseState(location.search)
  detailDepth = state.pelicula ? Math.max(0, detailDepth - 1) : 0
  apply()
})

function apply() {
  const searching = Boolean(state.q)
  const favView = state.view === 'favoritos'
  document.body.classList.toggle('is-searching', searching)
  document.body.classList.toggle('is-favs', favView)
  if (document.activeElement !== els.q) els.q.value = state.q
  els.favBtn.setAttribute('aria-pressed', String(favView))
  els.hero.hidden = els.rail.hidden = searching || favView
  els.chips.hidden = els.filters.hidden = searching || favView

  if (!searching && !favView && genres.length) {
    renderChips(els.chips, genres, state, (p) => navigate(p))
    renderFilters(els.filters, state, (p) => navigate(p))
  }
  document.title = searching ? `«${state.q}» · Butaca` : favView ? 'Favoritas · Butaca' : 'Butaca · Buscador de películas'

  if (listKey(state) !== list.key) loadList()

  if (state.pelicula) {
    if (els.detail.open && shownMovie === state.pelicula) return
    shownMovie = state.pelicula
    openDetail(els.detail, state.pelicula, { favorites, onOpen: openMovie, onClose: onDetailClosed })
  } else {
    shownMovie = null
    if (els.detail.open) els.detail.close()
  }
}

// ---------- Listas ----------
function listTitle() {
  if (state.view === 'favoritos') return 'Tus favoritas'
  if (state.q) return `Resultados para «${state.q}»`
  const g = genres.find((x) => String(x.id) === state.genero)?.name
  const base = state.orden === 'popular' ? 'Descubrir' : SORTS[state.orden].label
  return [base, g, yearLabel(state.anio)].filter(Boolean).join(' · ')
}

const yearLabel = (v) => (!v ? '' : v.endsWith('s') ? `años ${v.slice(2, 4)}` : v)

async function loadList({ more = false } = {}) {
  list.controller?.abort()
  const controller = (list.controller = new AbortController())
  if (!more) {
    Object.assign(list, { key: listKey(state), page: 0, totalPages: 0, total: 0, items: [] })
    els.title.textContent = listTitle()
    els.meta.textContent = ''
    els.grid.replaceChildren(...skeletons(state.view === 'favoritos' ? 0 : 10))
    els.more.replaceChildren()
  } else {
    els.more.replaceChildren(h('button', { class: 'btn btn-wide', type: 'button', disabled: true }, h('span', { class: 'spinner' }), 'Cargando…'))
  }

  if (state.view === 'favoritos') return showFavorites()

  list.loading = true
  const page = list.page + 1
  try {
    const data = state.q ? await api.search(state.q, page, { signal: controller.signal }) : await api.discover(state, page, { signal: controller.signal })
    // TMDB no deja pasar de la página 500
    Object.assign(list, { page, totalPages: Math.min(data.total_pages, 500), total: data.total_results })
    const fresh = data.results.filter((m) => !list.items.some((x) => x.id === m.id))
    list.items.push(...fresh)
    if (!more) els.grid.replaceChildren()
    els.grid.append(...fresh.map((m, i) => card(m, { onOpen: openMovie, favorites, index: i })))
    renderMeta()
    if (!list.items.length) els.grid.replaceChildren(noResults())
  } catch (e) {
    if (e.name === 'AbortError') return
    if (more) els.more.replaceChildren(h('button', { class: 'btn btn-wide', type: 'button', onClick: () => loadList({ more: true }) }, h('span', { svg: icons.refresh }), 'Reintentar'))
    else els.grid.replaceChildren(error(e.message, () => loadList()))
  } finally {
    list.loading = false
  }
}

function renderMeta() {
  els.meta.textContent = list.total ? `${formatCount(list.items.length)} de ${formatCount(list.total)} películas` : ''
  if (list.page < list.totalPages) {
    els.more.replaceChildren(h('button', { class: 'btn btn-wide', type: 'button', onClick: () => loadList({ more: true }) }, 'Cargar más películas'))
  } else {
    els.more.replaceChildren(list.items.length > 20 ? h('p', { class: 'end' }, 'Fin de la cartelera. ¡Ya lo has visto todo! 🍿') : '')
  }
}

function noResults() {
  if (state.q)
    return empty({
      title: 'Ninguna película con ese título',
      text: 'Prueba con menos palabras, revisa la ortografía o busca por el título original.',
      action: { label: 'Limpiar búsqueda', fn: () => navigate({ q: '' }) },
    })
  return empty({
    title: 'No hay películas con estos filtros',
    text: 'Prueba con otro género o amplía el rango de años.',
    action: { label: 'Quitar filtros', fn: () => navigate({ genero: '', anio: '', orden: 'popular' }) },
  })
}

function showFavorites() {
  const favs = favorites.all()
  els.title.textContent = listTitle()
  els.meta.textContent = favs.length ? `${favs.length} ${favs.length === 1 ? 'película guardada' : 'películas guardadas'} en este navegador` : ''
  els.more.replaceChildren()
  els.grid.replaceChildren(
    ...(favs.length
      ? favs.map((m, i) => card(m, { onOpen: openMovie, favorites, index: i }))
      : [empty({ title: 'Aún no tienes favoritas', text: 'Pulsa el corazón de cualquier película para guardarla aquí. Se quedan en tu navegador.', action: { label: 'Descubrir películas', fn: () => navigate({ view: 'descubrir' }) } })]),
  )
}

// ---------- Ficha ----------
// Cuántas fichas se han abierto desde la app (p. ej. saltando a "similares"): al cerrar se vuelve atrás todas de golpe
let detailDepth = 0
let shownMovie = null
function openMovie(id) {
  detailDepth++
  navigate({ pelicula: id })
}
function onDetailClosed() {
  document.documentElement.classList.remove('modal-open')
  if (!state.pelicula) return
  // Si la ficha se abrió desde la app, se vuelve atrás en el historial; si se entró con un enlace, se limpia la URL.
  if (detailDepth > 0 && history.state?.butaca) {
    const n = detailDepth
    detailDepth = 0
    history.go(-n)
  } else {
    detailDepth = 0
    navigate({ pelicula: null }, { replace: true })
  }
}
// Clic en el fondo oscuro del diálogo = cerrar
els.detail.addEventListener('click', (e) => {
  if (e.target === els.detail) els.detail.close()
})

// ---------- Búsqueda ----------
const searchLive = debounce((value) => {
  const q = value.trim()
  if (q === state.q) return
  // Mientras se escribe se reemplaza la entrada del historial para no llenarlo de letras sueltas
  navigate({ q, view: 'descubrir', pelicula: null }, { replace: Boolean(state.q) && Boolean(q) })
}, 350)
els.q.addEventListener('input', (e) => searchLive(e.target.value))
els.form.addEventListener('submit', (e) => {
  e.preventDefault()
  searchLive.cancel()
  const q = els.q.value.trim()
  if (q !== state.q) navigate({ q, view: 'descubrir', pelicula: null })
  els.grid.focus({ preventScroll: true })
  els.grid.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
})
els.q.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && els.q.value) {
    els.q.value = ''
    searchLive.cancel()
    navigate({ q: '' })
  }
})
addEventListener('keydown', (e) => {
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && !els.detail.open) {
    e.preventDefault()
    els.q.focus()
  }
})

// ---------- Favoritas y tema ----------
const paintFavCount = () => {
  const n = favorites.all().length
  els.favCount.textContent = String(n)
  els.favCount.hidden = n === 0
  els.favBtn.setAttribute('aria-label', n ? `Favoritas (${n})` : 'Favoritas')
}
favorites.onChange(() => {
  paintFavCount()
  if (state.view === 'favoritos' && !els.detail.open) showFavorites()
})
els.favBtn.querySelector('.pill-ico').innerHTML = icons.heart
els.favBtn.addEventListener('click', () => navigate({ view: state.view === 'favoritos' ? 'descubrir' : 'favoritos', q: '', pelicula: null }))
// Al cerrar la ficha en la vista de favoritas, refrescar por si se quitó alguna
els.detail.addEventListener('close', () => state.view === 'favoritos' && showFavorites())

function paintTheme() {
  const dark = document.documentElement.dataset.theme !== 'light'
  els.themeBtn.innerHTML = dark ? icons.sun : icons.moon
  els.themeBtn.setAttribute('aria-label', dark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro')
  $('meta[name="theme-color"]').setAttribute('content', dark ? '#120a0b' : '#f7f1ea')
}
els.themeBtn.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'
  document.documentElement.dataset.theme = next
  try {
    localStorage.setItem('butaca:tema', next)
  } catch {}
  paintTheme()
})
$('.search-ico').innerHTML = icons.search

// ---------- Arranque ----------
async function start() {
  paintTheme()
  paintFavCount()
  els.hero.replaceChildren(h('div', { class: 'hero-skeleton sk', 'aria-hidden': 'true' }))
  // Géneros y tendencias en paralelo; si fallan, la app sigue funcionando
  const [g, t] = await Promise.allSettled([api.genres(), api.trending()])
  if (g.status === 'fulfilled') {
    genres = g.value
    genresById = new Map(genres.map((x) => [x.id, x.name]))
  }
  if (t.status === 'fulfilled') {
    const trending = t.value.results
    renderHero(els.hero, trending.find((m) => m.backdrop_path) || trending[0], { onOpen: openMovie, genresById })
    renderRail(els.rail, trending, { onOpen: openMovie })
  } else {
    els.hero.replaceChildren()
  }
  apply()
}

start()

