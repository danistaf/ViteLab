import type { Lesson } from '../../engine/types'
import { lesson12 } from './lesson-12'
import { lesson13 } from './lesson-13'
import { lesson14 } from './lesson-14'

/** Lecciones de la fase 5. Se cargan juntas: un fragmento por fase. */
export const lessons: Lesson[] = [lesson12, lesson13, lesson14]
