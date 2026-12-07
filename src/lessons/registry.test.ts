import { describe, expect, it } from 'vitest'
import { LESSONS } from '../content/curriculum'
import { resolveSnapshot } from '../engine/snapshots/resolve'
import { LESSON_CONTENT, lessonById } from '.'
import { loadedLesson, loadLesson } from './registry'

describe('carga de lecciones por fase', () => {
  it('cada fase tiene exactamente sus lecciones del índice', () => {
    expect(LESSON_CONTENT.map((l) => l.id)).toEqual(LESSONS.map((l) => l.id))
  })

  it('los minutos del índice son los de las notas de presentador', () => {
    for (const outline of LESSONS) {
      expect(lessonById(outline.id)?.presenter.minutes, `lección ${outline.id}`).toBe(
        outline.minutes,
      )
    }
  })

  it('una lección no está disponible hasta cargar su fase', async () => {
    expect(loadedLesson(54)).toBeUndefined()
    const lesson = await loadLesson(54)
    expect(lesson.id).toBe(54)
    expect(loadedLesson(53)?.id).toBe(53)
  })

  it('al cargar una lección se cargan las que necesitan sus instantáneas', async () => {
    const lesson = await loadLesson(40)
    // La 40 parte del final de la 27, que a su vez viene de lecciones anteriores
    const start = resolveSnapshot(lesson.startState, loadedLesson)
    expect(start).toEqual(resolveSnapshot(lesson.startState, lessonById))
  })

  it('rechaza una lección que no existe', async () => {
    await expect(loadLesson(99)).rejects.toThrow('no existe')
  })
})
