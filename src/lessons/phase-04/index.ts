import type { Lesson } from '../../engine/types'
import { lesson09 } from './lesson-09'
import { lesson10 } from './lesson-10'
import { lesson11 } from './lesson-11'

/** Lecciones de la fase 4. Se cargan juntas: un fragmento por fase. */
export const lessons: Lesson[] = [lesson09, lesson10, lesson11]
