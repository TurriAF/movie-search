// Filtros de Descubrir: chips de género, año y orden.
import { h } from '../dom.js'
import { SORTS } from '../state.js'
import { yearOptions } from '../utils.js'

export function renderChips(root, genres, state, onChange) {
  const chip = (id, name) =>
    h(
      'button',
      { class: `chip${state.genero === id ? ' on' : ''}`, type: 'button', 'aria-pressed': String(state.genero === id), onClick: () => onChange({ genero: state.genero === id && id ? '' : id }) },
      name,
    )
  root.replaceChildren(chip('', 'Todas'), ...genres.map((g) => chip(String(g.id), g.name)))
  // Centrar el género activo desplazando solo la fila (sin mover la página)
  const on = root.querySelector('.chip.on')
  if (on) root.scrollLeft = on.offsetLeft - (root.clientWidth - on.offsetWidth) / 2
}

export function renderFilters(root, state, onChange) {
  const { decades, years } = yearOptions()
  const year = h(
    'select',
    { id: 'anio', onChange: (e) => onChange({ anio: e.target.value }) },
    h('option', { value: '' }, 'Cualquier año'),
    h('optgroup', { label: 'Décadas' }, decades.map((o) => h('option', { value: o.value }, o.label))),
    h('optgroup', { label: 'Años' }, years.map((o) => h('option', { value: o.value }, o.label))),
  )
  year.value = state.anio
  const sort = h(
    'select',
    { id: 'orden', onChange: (e) => onChange({ orden: e.target.value }) },
    Object.entries(SORTS).map(([k, s]) => h('option', { value: k }, s.label)),
  )
  sort.value = state.orden
  root.replaceChildren(
    h('label', { class: 'select' }, h('span', { class: 'sr-only' }, 'Año'), year),
    h('label', { class: 'select' }, h('span', { class: 'sr-only' }, 'Ordenar por'), sort),
  )
}
