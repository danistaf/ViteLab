import { LESSONS, lessonsOfPhase } from '../../content/curriculum'

export interface UnlockContext {
  /** Ids de lecciones superadas (incluye las marcadas "para repasar") */
  completed: ReadonlySet<number>
  /** Sin bloqueos o modo presentador */
  free: boolean
}

/** Lección anterior en el orden del curso, o null si es la primera. */
export function previousLessonId(id: number): number | null {
  const index = LESSONS.findIndex((l) => l.id === id)
  if (index <= 0) return null
  return LESSONS[index - 1]?.id ?? null
}

export function nextLessonId(id: number): number | null {
  const index = LESSONS.findIndex((l) => l.id === id)
  if (index === -1) return null
  return LESSONS[index + 1]?.id ?? null
}

/**
 * Una lección está desbloqueada si es la primera, si la anterior está superada
 * o si el usuario navega sin bloqueos.
 */
export function isUnlocked(id: number, ctx: UnlockContext): boolean {
  if (!LESSONS.some((l) => l.id === id)) return false
  if (ctx.free) return true
  const prev = previousLessonId(id)
  return prev === null || ctx.completed.has(prev)
}

/** Primera lección sin superar: a donde lleva el botón "Continuar". */
export function firstPendingLessonId(completed: ReadonlySet<number>): number | null {
  return LESSONS.find((l) => !completed.has(l.id))?.id ?? null
}

/** Logro de fase: todas sus lecciones no opcionales superadas. */
export function isPhaseComplete(phaseId: number, completed: ReadonlySet<number>): boolean {
  const required = lessonsOfPhase(phaseId).filter((l) => !l.optional)
  return required.length > 0 && required.every((l) => completed.has(l.id))
}
