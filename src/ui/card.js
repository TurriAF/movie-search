// Tarjeta de película: póster, nota, título, año y botón de favorita.
import { h, icons } from '../dom.js'
import { img, srcset } from '../api.js'
import { formatRating, ratingLevel, yearOf } from '../utils.js'

export function poster(path, title, { sizes = '(max-width: 600px) 45vw, 200px', eager = false } = {}) {
  if (!path) return h('div', { class: 'poster poster-empty', role: 'img', 'aria-label': `${title} (sin póster)` }, h('span', { svg: icons.film }), h('span', {}, title))
  return h('img', {
    class: 'poster',
    src: img(path, 'w342'),
    srcset: srcset(path),
    sizes,
    alt: `Póster de ${title}`,
    loading: eager ? 'eager' : 'lazy',
    decoding: 'async',
    width: 342,
    height: 513,
  })
}

export function rating(vote, count) {
  return h('span', { class: `rating r-${ratingLevel(vote)}`, title: count ? `${count} votos` : 'Sin votos' }, h('span', { svg: icons.star }), formatRating(vote, count))
}

export function card(movie, { onOpen, favorites, index = 0 }) {
  const fav = favorites.has(movie.id)
  const favBtn = h(
    'button',
    {
      class: `fav${fav ? ' on' : ''}`,
      type: 'button',
      'aria-pressed': String(fav),
      'aria-label': `${fav ? 'Quitar de' : 'Añadir a'} favoritas: ${movie.title}`,
      onClick: (e) => {
        e.stopPropagation()
        const on = favorites.toggle(movie)
        favBtn.classList.toggle('on', on)
        favBtn.setAttribute('aria-pressed', String(on))
        favBtn.setAttribute('aria-label', `${on ? 'Quitar de' : 'Añadir a'} favoritas: ${movie.title}`)
        favBtn.classList.remove('pop')
        void favBtn.offsetWidth
        favBtn.classList.add('pop')
      },
    },
    h('span', { svg: icons.heart }),
  )

  return h(
    'article',
    { class: 'card', style: `--i:${index % 20}`, dataset: { id: movie.id } },
    h(
      'button',
      { class: 'card-open', type: 'button', onClick: () => onOpen(movie.id), 'aria-label': `${movie.title}${yearOf(movie.release_date) ? `, ${yearOf(movie.release_date)}` : ''}. Ver ficha` },
      h('div', { class: 'card-media' }, poster(movie.poster_path, movie.title, { eager: index < 4 }), rating(movie.vote_average, movie.vote_count)),
      h('div', { class: 'card-body' }, h('h3', { class: 'card-title' }, movie.title), h('p', { class: 'card-year' }, yearOf(movie.release_date) || 'Sin fecha')),
    ),
    favBtn,
  )
}
