import type { Lesson } from '../../engine/types'
import { lesson06 } from './lesson-06'
import { lesson07 } from './lesson-07'
import { lesson08 } from './lesson-08'

/** Lecciones de la fase 3. Se cargan juntas: un fragmento por fase. */
export const lessons: Lesson[] = [lesson06, lesson07, lesson08]
