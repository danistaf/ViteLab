import type { Lesson } from '../../engine/types'
import { lesson03 } from './lesson-03'
import { lesson04 } from './lesson-04'
import { lesson05 } from './lesson-05'

/** Lecciones de la fase 2. Se cargan juntas: un fragmento por fase. */
export const lessons: Lesson[] = [lesson03, lesson04, lesson05]
