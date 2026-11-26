// Estados de la interfaz: cargando, vacío y error.
import { h, icons } from '../dom.js'

export const skeletons = (n = 10) =>
  Array.from({ length: n }, () =>
    h('div', { class: 'card skeleton', 'aria-hidden': 'true' }, h('div', { class: 'card-media sk' }), h('div', { class: 'card-body' }, h('div', { class: 'sk sk-line' }), h('div', { class: 'sk sk-line short' }))),
  )

export function empty({ title, text, action }) {
  return h(
    'div',
    { class: 'state', role: 'status' },
    h('div', { class: 'state-art', 'aria-hidden': 'true' }, h('span', { svg: icons.film })),
    h('h3', {}, title),
    h('p', {}, text),
    action ? h('button', { class: 'btn', type: 'button', onClick: action.fn }, action.label) : null,
  )
}

export function error(message, retry) {
  return h(
    'div',
    { class: 'state state-error', role: 'alert' },
    h('div', { class: 'state-art', 'aria-hidden': 'true' }, '⚠'),
    h('h3', {}, 'Se ha cortado la proyección'),
    h('p', {}, message),
    h('button', { class: 'btn', type: 'button', onClick: retry }, h('span', { svg: icons.refresh }), 'Reintentar'),
  )
}
