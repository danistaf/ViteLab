import type { Lesson } from '../engine/types'
import { exampleLesson } from './demo/example'
import { lesson01 } from './phase-01/lesson-01'

/** Lecciones escritas */
export const LESSON_CONTENT: Lesson[] = [lesson01]

/**
 * Registro de lecciones.
 * Las lecciones aún sin escribir muestran la lección de ejemplo del motor.
 * Después se cargarán bajo demanda por fase.
 */
export function getLessonContent(id: number): Lesson | undefined {
  return LESSON_CONTENT.find((l) => l.id === id) ?? exampleLesson
}

/** Búsqueda para resolver instantáneas que apuntan a otra lección */
export function lessonById(id: number): Lesson | undefined {
  return [...LESSON_CONTENT, exampleLesson].find((l) => l.id === id)
}

/** Todas las lecciones con datos, incluida la de ejemplo (para los tests) */
export const ALL_LESSON_DATA: Lesson[] = [...LESSON_CONTENT, exampleLesson]
