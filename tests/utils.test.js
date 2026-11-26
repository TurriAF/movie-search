import { describe, it, expect, vi } from 'vitest'
import { debounce, formatRuntime, yearOf, formatDate, formatRating, ratingLevel, yearOptions, yearRange } from '../src/utils.js'

describe('formatRuntime', () => {
  it('convierte minutos en horas y minutos', () => {
    expect(formatRuntime(139)).toBe('2 h 19 min')
    expect(formatRuntime(120)).toBe('2 h')
    expect(formatRuntime(45)).toBe('45 min')
  })
  it('devuelve vacío si no hay duración', () => {
    expect(formatRuntime(0)).toBe('')
    expect(formatRuntime(undefined)).toBe('')
  })
})

describe('fechas', () => {
  it('extrae el año', () => {
    expect(yearOf('1999-10-15')).toBe('1999')
    expect(yearOf('')).toBe('')
    expect(yearOf(null)).toBe('')
  })
  it('formatea la fecha en español', () => {
    expect(formatDate('1999-10-15')).toMatch(/15 oct.? 1999/)
    expect(formatDate('nope')).toBe('')
  })
})

describe('nota', () => {
  it('usa una decimal con coma', () => {
    expect(formatRating(8.437, 100)).toBe('8,4')
  })
  it('muestra un guion si no hay votos', () => {
    expect(formatRating(0)).toBe('—')
    expect(formatRating(7, 0)).toBe('—')
  })
  it('clasifica la nota por niveles', () => {
    expect(ratingLevel(8)).toBe('high')
    expect(ratingLevel(6)).toBe('mid')
    expect(ratingLevel(4)).toBe('low')
    expect(ratingLevel(0)).toBe('none')
  })
})

describe('años', () => {
  it('genera décadas y años desde el actual', () => {
    const { decades, years } = yearOptions(2026, 1990)
    expect(decades.map((d) => d.value)).toEqual(['2020s', '2010s', '2000s', '1990s'])
    expect(years[0].value).toBe('2026')
    expect(years.at(-1).value).toBe('1990')
  })
  it('convierte década o año en rango de fechas', () => {
    expect(yearRange('1990s')).toEqual({ gte: '1990-01-01', lte: '1999-12-31' })
    expect(yearRange('2004')).toEqual({ gte: '2004-01-01', lte: '2004-12-31' })
    expect(yearRange('')).toBeNull()
    expect(yearRange('abc')).toBeNull()
  })
})

describe('debounce', () => {
  it('solo ejecuta la última llamada', () => {
    vi.useFakeTimers()
    const fn = vi.fn()
    const d = debounce(fn, 300)
    d('d')
    d('du')
    d('dune')
    vi.advanceTimersByTime(299)
    expect(fn).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(fn).toHaveBeenCalledOnce()
    expect(fn).toHaveBeenCalledWith('dune')
    vi.useRealTimers()
  })
  it('se puede cancelar', () => {
    vi.useFakeTimers()
    const fn = vi.fn()
    const d = debounce(fn, 100)
    d()
    d.cancel()
    vi.advanceTimersByTime(200)
    expect(fn).not.toHaveBeenCalled()
    vi.useRealTimers()
  })
})
