import type { Lesson, ProjectSnapshot, SnapshotRef } from '../types'
import { applyPatch } from '../vfs/vfs'

export type LessonLookup = (id: number) => Lesson | undefined

/**
 * Convierte una referencia de instantánea en el proyecto completo.
 * Cada lección parte del final (o del inicio) de otra y aplica un parche.
 */
export function resolveSnapshot(
  ref: SnapshotRef,
  lookup: LessonLookup,
  seen: ReadonlySet<string> = new Set(),
): ProjectSnapshot {
  if (ref.from === 'empty') return applyPatch({}, ref.patch)
  const key = `${ref.from}:${ref.lesson}`
  if (seen.has(key)) throw new Error(`Instantánea circular en ${key}`)
  const lesson = lookup(ref.lesson)
  if (!lesson) throw new Error(`La instantánea apunta a la lección ${ref.lesson}, que no existe`)
  const base = ref.from === 'lesson-end' ? lesson.endState : lesson.startState
  return applyPatch(resolveSnapshot(base, lookup, new Set([...seen, key])), ref.patch)
}
