import type { Lesson } from '../engine/types'
import { exampleLesson } from './demo/example'
import { lessons as phase01 } from './phase-01'
import { lessons as phase02 } from './phase-02'
import { lessons as phase03 } from './phase-03'
import { lessons as phase04 } from './phase-04'
import { lessons as phase05 } from './phase-05'
import { lessons as phase06 } from './phase-06'
import { lessons as phase07 } from './phase-07'
import { lessons as phase08 } from './phase-08'
import { lessons as phase09 } from './phase-09'
import { lessons as phase10 } from './phase-10'
import { lessons as phase11 } from './phase-11'
import { lessons as phase12 } from './phase-12'
import { lessons as phase13 } from './phase-13'
import { lessons as phase14 } from './phase-14'
import { lessons as phase15 } from './phase-15'

/**
 * Todas las lecciones cargadas de golpe. Solo lo usan los tests:
 * la aplicación carga cada fase bajo demanda con ./registry.
 */
export const LESSON_CONTENT: Lesson[] = [
  ...phase01,
  ...phase02,
  ...phase03,
  ...phase04,
  ...phase05,
  ...phase06,
  ...phase07,
  ...phase08,
  ...phase09,
  ...phase10,
  ...phase11,
  ...phase12,
  ...phase13,
  ...phase14,
  ...phase15,
]

/** Búsqueda para resolver instantáneas que apuntan a otra lección */
export function lessonById(id: number): Lesson | undefined {
  return [...LESSON_CONTENT, exampleLesson].find((l) => l.id === id)
}

/** Todas las lecciones con datos, incluida la de ejemplo (para los tests) */
export const ALL_LESSON_DATA: Lesson[] = [...LESSON_CONTENT, exampleLesson]
