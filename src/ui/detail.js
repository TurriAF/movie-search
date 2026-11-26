// Ficha de la película en un <dialog> nativo: tráiler, reparto, plataformas y similares.
import { h, icons } from '../dom.js'
import { api, img, pickTrailer, trailerFallback, ageRating } from '../api.js'
import { formatDate, formatRating, formatRuntime, yearOf } from '../utils.js'
import { poster, rating } from './card.js'

let controller

export async function openDetail(dialog, id, { favorites, onClose, onOpen }) {
  controller?.abort()
  controller = new AbortController()
  const { signal } = controller

  dialog.replaceChildren(closeBtn(dialog), h('div', { class: 'detail-loading', role: 'status' }, h('span', { class: 'spinner' }), 'Cargando la ficha…'))
  dialog.onclose = () => {
    controller?.abort()
    onClose()
  }
  if (!dialog.open) {
    dialog.showModal()
    document.documentElement.classList.add('modal-open')
  }
  dialog.scrollTop = 0

  try {
    const m = await api.movie(id, { signal })
    let trailer = pickTrailer(m.videos?.results)
    if (!trailer) trailer = pickTrailer(await trailerFallback(id, { signal }).catch(() => []))
    if (signal.aborted) return
    dialog.replaceChildren(closeBtn(dialog), render(m, trailer, { favorites, onOpen }))
    dialog.querySelector('.detail-close')?.focus()
  } catch (e) {
    if (e.name === 'AbortError') return
    dialog.replaceChildren(
      closeBtn(dialog),
      h('div', { class: 'state state-error', role: 'alert' }, h('h3', {}, 'No se pudo cargar la ficha'), h('p', {}, e.message), h('button', { class: 'btn', type: 'button', onClick: () => openDetail(dialog, id, { favorites, onClose, onOpen }) }, 'Reintentar')),
    )
  }
}

function closeBtn(dialog) {
  return h('button', { class: 'detail-close icon-btn', type: 'button', 'aria-label': 'Cerrar ficha', onClick: () => dialog.close() }, h('span', { svg: icons.close }))
}

function render(m, trailer, { favorites, onOpen }) {
  const cert = ageRating(m.release_dates)
  const director = m.credits?.crew?.find((c) => c.job === 'Director')
  const cast = (m.credits?.cast || []).slice(0, 12)
  const prov = m['watch/providers']?.results?.ES
  const similar = (m.similar?.results || []).filter((s) => s.poster_path).slice(0, 10)

  const fav = favorites.has(m.id)
  const favBtn = h('button', { class: `btn${fav ? ' on' : ''}`, type: 'button', 'aria-pressed': String(fav) }, h('span', { svg: icons.heart }), fav ? 'En favoritas' : 'Añadir a favoritas')
  favBtn.addEventListener('click', () => {
    const on = favorites.toggle(m)
    favBtn.classList.toggle('on', on)
    favBtn.setAttribute('aria-pressed', String(on))
    favBtn.lastChild.textContent = on ? 'En favoritas' : 'Añadir a favoritas'
  })

  return h(
    'article',
    { class: 'detail-body' },
    h('div', { class: 'detail-backdrop', 'aria-hidden': 'true' }, m.backdrop_path ? h('img', { src: img(m.backdrop_path, 'w1280'), alt: '' }) : null),
    h(
      'header',
      { class: 'detail-head' },
      h('div', { class: 'detail-poster' }, poster(m.poster_path, m.title, { sizes: '220px', eager: true })),
      h(
        'div',
        { class: 'detail-info' },
        h('h2', { id: 'detailTitle', class: 'detail-title' }, m.title, yearOf(m.release_date) ? h('span', { class: 'detail-year' }, ` (${yearOf(m.release_date)})`) : null),
        m.original_title && m.original_title !== m.title ? h('p', { class: 'detail-original' }, `Título original: ${m.original_title}`) : null,
        h(
          'p',
          { class: 'detail-facts' },
          rating(m.vote_average, m.vote_count),
          cert ? h('span', { class: 'cert', title: 'Clasificación por edad en España' }, cert) : null,
          m.runtime ? h('span', {}, h('span', { svg: icons.clock }), formatRuntime(m.runtime)) : null,
          m.release_date ? h('span', {}, formatDate(m.release_date)) : null,
        ),
        m.genres?.length ? h('ul', { class: 'tags', 'aria-label': 'Géneros' }, m.genres.map((g) => h('li', {}, g.name))) : null,
        m.tagline ? h('p', { class: 'detail-tagline' }, `“${m.tagline}”`) : null,
        h('p', { class: 'detail-overview' }, m.overview || 'Todavía no hay sinopsis en español para esta película.'),
        director ? h('p', { class: 'detail-director' }, 'Dirección: ', h('strong', {}, director.name)) : null,
        h('div', { class: 'detail-actions' }, favBtn),
      ),
    ),
    trailer ? section('Tráiler', trailerBlock(trailer, m.title)) : null,
    section('Dónde verla en España', providers(prov)),
    cast.length
      ? section(
          'Reparto principal',
          h(
            'ul',
            { class: 'cast' },
            cast.map((c) =>
              h(
                'li',
                { class: 'cast-item' },
                c.profile_path ? h('img', { src: img(c.profile_path, 'w185'), alt: c.name, loading: 'lazy', width: 185, height: 278 }) : h('div', { class: 'cast-empty', 'aria-hidden': 'true' }, initials(c.name)),
                h('strong', {}, c.name),
                c.character ? h('span', {}, c.character) : null,
              ),
            ),
          ),
        )
      : null,
    similar.length
      ? section(
          'Si te gusta, prueba con…',
          h(
            'ul',
            { class: 'similar' },
            similar.map((s) => h('li', {}, h('button', { class: 'similar-btn', type: 'button', onClick: () => onOpen(s.id), 'aria-label': `Ver ficha de ${s.title}` }, poster(s.poster_path, s.title, { sizes: '130px' }), h('span', {}, s.title)))),
          ),
        )
      : null,
  )
}

function section(title, content) {
  return h('section', { class: 'detail-section' }, h('h3', {}, title), content)
}

// El iframe de YouTube solo se carga al pulsar (más rápido y sin cookies hasta entonces)
function trailerBlock(v, title) {
  const wrap = h('div', { class: 'trailer' })
  const btn = h(
    'button',
    { class: 'trailer-play', type: 'button', 'aria-label': `Reproducir tráiler de ${title}` },
    h('img', { src: `https://i.ytimg.com/vi/${encodeURIComponent(v.key)}/hqdefault.jpg`, alt: '', loading: 'lazy' }),
    h('span', { class: 'trailer-ico' }, h('span', { svg: icons.play })),
  )
  btn.addEventListener('click', () => {
    wrap.replaceChildren(
      h('iframe', {
        src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.key)}?autoplay=1&rel=0`,
        title: `Tráiler de ${title}`,
        allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
        allowfullscreen: true,
        referrerpolicy: 'strict-origin-when-cross-origin',
      }),
    )
  })
  wrap.append(btn)
  return wrap
}

function providers(p) {
  const groups = [
    ['flatrate', 'En suscripción'],
    ['free', 'Gratis'],
    ['rent', 'Alquiler'],
    ['buy', 'Compra'],
  ].filter(([k]) => p?.[k]?.length)
  if (!groups.length) return h('p', { class: 'muted' }, 'No figura en ninguna plataforma en España ahora mismo.')
  return h(
    'div',
    { class: 'providers' },
    groups.map(([k, label]) =>
      h(
        'div',
        { class: 'prov-group' },
        h('span', { class: 'prov-label' }, label),
        h(
          'ul',
          { class: 'prov-list' },
          p[k].slice(0, 8).map((x) => h('li', { title: x.provider_name }, h('img', { src: img(x.logo_path, 'w92'), alt: x.provider_name, loading: 'lazy', width: 46, height: 46 }))),
        ),
      ),
    ),
    p.link ? h('p', { class: 'prov-note' }, 'Datos de JustWatch vía TMDB. ', h('a', { href: p.link, target: '_blank', rel: 'noopener' }, 'Ver todas las opciones')) : null,
  )
}

const initials = (name = '') =>
  name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
