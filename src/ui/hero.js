// Portada: la película nº 1 en tendencias + carril con el top 10 de la semana.
import { h, icons } from '../dom.js'
import { img } from '../api.js'
import { formatRating, yearOf } from '../utils.js'
import { poster } from './card.js'

export function renderHero(root, movie, { onOpen, genresById }) {
  if (!movie) return root.replaceChildren()
  const genres = (movie.genre_ids || []).map((id) => genresById.get(id)).filter(Boolean).slice(0, 3)
  root.replaceChildren(
    h(
      'div',
      { class: 'hero-bg', 'aria-hidden': 'true' },
      movie.backdrop_path
        ? h('img', {
            src: img(movie.backdrop_path, 'w1280'),
            srcset: `${img(movie.backdrop_path, 'w780')} 780w, ${img(movie.backdrop_path, 'w1280')} 1280w`,
            sizes: '100vw',
            alt: '',
            fetchpriority: 'high',
            decoding: 'async',
          })
        : null,
    ),
    h(
      'div',
      { class: 'hero-content' },
      h('p', { class: 'eyebrow' }, h('span', { class: 'live-dot' }), 'Nº 1 en tendencias esta semana'),
      h('h1', { class: 'hero-title' }, movie.title),
      h(
        'p',
        { class: 'hero-meta' },
        movie.vote_count > 0 ? h('span', { class: 'hero-rate' }, h('span', { svg: icons.star }), formatRating(movie.vote_average, movie.vote_count)) : h('span', { class: 'hero-rate' }, 'Próximo estreno'),
        yearOf(movie.release_date) ? h('span', {}, yearOf(movie.release_date)) : null,
        genres.length ? h('span', {}, genres.join(' · ')) : null,
      ),
      movie.overview ? h('p', { class: 'hero-overview' }, movie.overview) : null,
      h('div', { class: 'hero-actions' }, h('button', { class: 'btn btn-primary', type: 'button', onClick: () => onOpen(movie.id) }, h('span', { svg: icons.play }), 'Ver ficha y tráiler')),
    ),
  )
}

export function renderRail(root, movies, { onOpen }) {
  const top = movies.slice(0, 10)
  if (!top.length) return root.replaceChildren()
  root.replaceChildren(
    h('h2', { class: 'rail-title' }, 'Top 10 de la semana'),
    h(
      'ol',
      { class: 'rail' },
      top.map((m, i) =>
        h(
          'li',
          { class: 'rail-item' },
          h(
            'button',
            { class: 'rail-btn', type: 'button', onClick: () => onOpen(m.id), 'aria-label': `Número ${i + 1}: ${m.title}. Ver ficha` },
            h('span', { class: 'rail-rank', 'aria-hidden': 'true' }, String(i + 1)),
            poster(m.poster_path, m.title, { sizes: '140px' }),
          ),
        ),
      ),
    ),
  )
}
