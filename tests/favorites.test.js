import { describe, it, expect, beforeEach } from 'vitest'
import { createFavorites } from '../src/favorites.js'

const memoryStorage = () => {
  const data = new Map()
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)), data }
}
const movie = { id: 550, title: 'El club de la lucha', poster_path: '/a.jpg', release_date: '1999-10-15', vote_average: 8.4, vote_count: 30000, overview: 'no se guarda' }

describe('favoritos', () => {
  let storage
  beforeEach(() => (storage = memoryStorage()))

  it('añade y quita con toggle', () => {
    const fav = createFavorites(storage)
    expect(fav.toggle(movie)).toBe(true)
    expect(fav.has(550)).toBe(true)
    expect(fav.toggle(movie)).toBe(false)
    expect(fav.has(550)).toBe(false)
  })
  it('persiste en el almacenamiento y solo guarda lo necesario', () => {
    createFavorites(storage).toggle(movie)
    const again = createFavorites(storage)
    expect(again.all()).toHaveLength(1)
    expect(again.all()[0]).not.toHaveProperty('overview')
  })
  it('la última añadida va primero', () => {
    const fav = createFavorites(storage)
    fav.toggle(movie)
    fav.toggle({ id: 1, title: 'Otra' })
    expect(fav.all().map((m) => m.id)).toEqual([1, 550])
  })
  it('sobrevive a datos corruptos', () => {
    storage.setItem('butaca:favoritos', '{roto')
    expect(createFavorites(storage).all()).toEqual([])
  })
  it('sigue funcionando si el almacenamiento falla', () => {
    const broken = { getItem: () => { throw new Error('bloqueado') }, setItem: () => { throw new Error('lleno') } }
    const fav = createFavorites(broken)
    expect(fav.toggle(movie)).toBe(true)
    expect(fav.has(550)).toBe(true)
  })
  it('avisa a los suscriptores', () => {
    const fav = createFavorites(storage)
    let calls = 0
    const off = fav.onChange(() => calls++)
    fav.toggle(movie)
    off()
    fav.toggle(movie)
    expect(calls).toBe(1)
  })
})
