import { describe, expect, it } from 'vitest'
import {
  firstPendingLessonId,
  isPhaseComplete,
  isUnlocked,
  nextLessonId,
  previousLessonId,
} from './unlock'

const none = new Set<number>()

describe('desbloqueo de lecciones', () => {
  it('la lección 1 siempre está desbloqueada', () => {
    expect(isUnlocked(1, { completed: none, free: false })).toBe(true)
  })

  it('una lección exige superar la anterior', () => {
    expect(isUnlocked(2, { completed: none, free: false })).toBe(false)
    expect(isUnlocked(2, { completed: new Set([1]), free: false })).toBe(true)
  })

  it('Sin bloqueos abre cualquier lección existente', () => {
    expect(isUnlocked(58, { completed: none, free: true })).toBe(true)
    expect(isUnlocked(99, { completed: none, free: true })).toBe(false)
  })

  it('calcula anterior, siguiente y primera pendiente', () => {
    expect(previousLessonId(1)).toBeNull()
    expect(nextLessonId(58)).toBeNull()
    expect(nextLessonId(7)).toBe(8)
    expect(firstPendingLessonId(new Set([1, 2]))).toBe(3)
  })

  it('el logro de fase ignora las lecciones opcionales', () => {
    // Fase 6: lecciones 15 a 19, la 17 (Sass) es opcional
    expect(isPhaseComplete(6, new Set([15, 16, 18, 19]))).toBe(true)
    expect(isPhaseComplete(6, new Set([15, 16, 18]))).toBe(false)
  })
})
