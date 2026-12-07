import type { Lesson } from '../../engine/types'
import { lesson01 } from './lesson-01'
import { lesson02 } from './lesson-02'

/** Lecciones de la fase 1. Se cargan juntas: un fragmento por fase. */
export const lessons: Lesson[] = [lesson01, lesson02]
