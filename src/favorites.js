// Favoritos en localStorage. Se guarda lo justo para pintar la tarjeta sin pedir nada a la API.

const KEY = 'butaca:favoritos'
const listeners = new Set()

function read(storage) {
  try {
    const list = JSON.parse(storage.getItem(KEY) || '[]')
    return Array.isArray(list) ? list.filter((m) => m && Number.isInteger(m.id)) : []
  } catch {
    return []
  }
}

function write(storage, list) {
  try {
    storage.setItem(KEY, JSON.stringify(list))
  } catch {
    // Modo privado o almacenamiento lleno: los favoritos duran solo esta visita.
  }
}

/** Se puede inyectar otro almacenamiento (útil en los tests). */
export function createFavorites(storage = globalThis.localStorage) {
  let list = read(storage)
  const emit = () => listeners.forEach((fn) => fn(list))
  return {
    all: () => list,
    has: (id) => list.some((m) => m.id === id),
    toggle(movie) {
      const exists = list.some((m) => m.id === movie.id)
      list = exists
        ? list.filter((m) => m.id !== movie.id)
        : [{ id: movie.id, title: movie.title, poster_path: movie.poster_path ?? null, release_date: movie.release_date ?? '', vote_average: movie.vote_average ?? 0, vote_count: movie.vote_count ?? 0 }, ...list]
      write(storage, list)
      emit()
      return !exists
    },
    onChange(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
  }
}
