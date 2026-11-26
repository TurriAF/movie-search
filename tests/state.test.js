import { describe, it, expect } from 'vitest'
import { parseState, serializeState, listKey, DEFAULT_STATE } from '../src/state.js'

describe('estado en la URL', () => {
  it('sin parámetros devuelve el estado por defecto', () => {
    expect(parseState('')).toEqual({ ...DEFAULT_STATE })
  })
  it('lee búsqueda, filtros y ficha', () => {
    expect(parseState('?q=dune&genero=878&anio=2020s&orden=nota&pelicula=438631')).toEqual({
      view: 'descubrir',
      q: 'dune',
      genero: '878',
      anio: '2020s',
      orden: 'nota',
      pelicula: 438631,
    })
  })
  it('ignora valores no válidos', () => {
    const s = parseState('?genero=abc&anio=19&orden=hack&pelicula=-3&vista=otra')
    expect(s).toEqual({ ...DEFAULT_STATE })
  })
  it('limita y recorta la búsqueda', () => {
    expect(parseState(`?q=${'a'.repeat(300)}`).q).toHaveLength(100)
    expect(parseState('?q=%20%20alien%20').q).toBe('alien')
  })
  it('serializa omitiendo los valores por defecto', () => {
    expect(serializeState(DEFAULT_STATE)).toBe('')
    expect(serializeState({ ...DEFAULT_STATE, orden: 'popular', genero: '16' })).toBe('?genero=16')
    expect(serializeState({ ...DEFAULT_STATE, view: 'favoritos' })).toBe('?vista=favoritos')
  })
  it('ida y vuelta sin pérdidas', () => {
    const s = { view: 'descubrir', q: 'el señor de los anillos', genero: '12', anio: '2001', orden: 'estreno', pelicula: 120 }
    expect(parseState(serializeState(s))).toEqual(s)
  })
  it('la clave de lista no depende de la ficha abierta', () => {
    expect(listKey({ ...DEFAULT_STATE, pelicula: 1 })).toBe(listKey({ ...DEFAULT_STATE, pelicula: 2 }))
    expect(listKey({ ...DEFAULT_STATE, q: 'a' })).not.toBe(listKey(DEFAULT_STATE))
  })
})
