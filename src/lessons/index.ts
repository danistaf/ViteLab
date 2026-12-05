import type { Lesson } from '../engine/types'
import { placeholderLesson } from './demo/placeholder'

/**
 * Registro de lecciones.
 * Hito 1: todas las lecciones usan la lección ficticia para probar el layout.
 * A partir del Hito 3 se cargarán bajo demanda por fase.
 */
export function getLessonContent(id: number): Lesson | undefined {
  void id
  return placeholderLesson
}
