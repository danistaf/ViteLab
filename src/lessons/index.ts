import type { Lesson } from '../engine/types'
import { exampleLesson } from './demo/example'
import { lesson01 } from './phase-01/lesson-01'
import { lesson02 } from './phase-01/lesson-02'
import { lesson03 } from './phase-02/lesson-03'
import { lesson04 } from './phase-02/lesson-04'
import { lesson05 } from './phase-02/lesson-05'
import { lesson06 } from './phase-03/lesson-06'
import { lesson07 } from './phase-03/lesson-07'
import { lesson08 } from './phase-03/lesson-08'
import { lesson09 } from './phase-04/lesson-09'
import { lesson10 } from './phase-04/lesson-10'
import { lesson11 } from './phase-04/lesson-11'
import { lesson12 } from './phase-05/lesson-12'
import { lesson13 } from './phase-05/lesson-13'
import { lesson14 } from './phase-05/lesson-14'
import { lesson15 } from './phase-06/lesson-15'
import { lesson16 } from './phase-06/lesson-16'
import { lesson17 } from './phase-06/lesson-17'
import { lesson18 } from './phase-06/lesson-18'
import { lesson19 } from './phase-06/lesson-19'
import { lesson20 } from './phase-07/lesson-20'
import { lesson21 } from './phase-07/lesson-21'
import { lesson22 } from './phase-07/lesson-22'
import { lesson23 } from './phase-07/lesson-23'
import { lesson24 } from './phase-08/lesson-24'
import { lesson25 } from './phase-08/lesson-25'
import { lesson26 } from './phase-08/lesson-26'
import { lesson27 } from './phase-08/lesson-27'
import { lesson28 } from './phase-09/lesson-28'
import { lesson29 } from './phase-09/lesson-29'
import { lesson30 } from './phase-09/lesson-30'
import { lesson31 } from './phase-09/lesson-31'
import { lesson32 } from './phase-09/lesson-32'
import { lesson33 } from './phase-10/lesson-33'
import { lesson34 } from './phase-10/lesson-34'
import { lesson35 } from './phase-10/lesson-35'
import { lesson36 } from './phase-10/lesson-36'
import { lesson37 } from './phase-11/lesson-37'
import { lesson38 } from './phase-11/lesson-38'
import { lesson39 } from './phase-11/lesson-39'
import { lesson40 } from './phase-12/lesson-40'
import { lesson41 } from './phase-12/lesson-41'
import { lesson42 } from './phase-12/lesson-42'
import { lesson43 } from './phase-12/lesson-43'
import { lesson44 } from './phase-12/lesson-44'
import { lesson45 } from './phase-12/lesson-45'
import { lesson46 } from './phase-13/lesson-46'
import { lesson47 } from './phase-13/lesson-47'
import { lesson48 } from './phase-13/lesson-48'
import { lesson49 } from './phase-13/lesson-49'
import { lesson50 } from './phase-13/lesson-50'
import { lesson51 } from './phase-14/lesson-51'
import { lesson52 } from './phase-14/lesson-52'
import { lesson53 } from './phase-14/lesson-53'
import { lesson54 } from './phase-14/lesson-54'
import { lesson55 } from './phase-15/lesson-55'
import { lesson56 } from './phase-15/lesson-56'
import { lesson57 } from './phase-15/lesson-57'
import { lesson58 } from './phase-15/lesson-58'

/** Lecciones escritas */
export const LESSON_CONTENT: Lesson[] = [
  lesson01,
  lesson02,
  lesson03,
  lesson04,
  lesson05,
  lesson06,
  lesson07,
  lesson08,
  lesson09,
  lesson10,
  lesson11,
  lesson12,
  lesson13,
  lesson14,
  lesson15,
  lesson16,
  lesson17,
  lesson18,
  lesson19,
  lesson20,
  lesson21,
  lesson22,
  lesson23,
  lesson24,
  lesson25,
  lesson26,
  lesson27,
  lesson28,
  lesson29,
  lesson30,
  lesson31,
  lesson32,
  lesson33,
  lesson34,
  lesson35,
  lesson36,
  lesson37,
  lesson38,
  lesson39,
  lesson40,
  lesson41,
  lesson42,
  lesson43,
  lesson44,
  lesson45,
  lesson46,
  lesson47,
  lesson48,
  lesson49,
  lesson50,
  lesson51,
  lesson52,
  lesson53,
  lesson54,
  lesson55,
  lesson56,
  lesson57,
  lesson58,
]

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
