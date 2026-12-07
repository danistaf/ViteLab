import type { Lesson } from '../../engine/types'
import { lesson20 } from './lesson-20'
import { lesson21 } from './lesson-21'
import { lesson22 } from './lesson-22'
import { lesson23 } from './lesson-23'

/** Lecciones de la fase 7. Se cargan juntas: un fragmento por fase. */
export const lessons: Lesson[] = [lesson20, lesson21, lesson22, lesson23]
