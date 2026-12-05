import type { Lesson, ProjectSnapshot, SnapshotRef } from '../types'
import { applyActions, initialActionState } from '../actions'
import { applyPatch } from '../vfs/vfs'

export type LessonLookup = (id: number) => Lesson | undefined

/**
 * Convierte una referencia de instantánea en el proyecto completo.
 * Cada lección parte del final (o del inicio) de otra, aplica un parche
 * y, si hace falta, ejecuta acciones (como `npm run build`).
 */
export function resolveSnapshot(
  ref: SnapshotRef,
  lookup: LessonLookup,
  seen: ReadonlySet<string> = new Set(),
): ProjectSnapshot {
  const finish = (vfs: ProjectSnapshot) => {
    const patched = applyPatch(vfs, ref.patch)
    return ref.run?.length ? applyActions(initialActionState(patched), ref.run).vfs : patched
  }
  if (ref.from === 'empty') return finish({})
  const key = `${ref.from}:${ref.lesson}`
  if (seen.has(key)) throw new Error(`Instantánea circular en ${key}`)
  const lesson = lookup(ref.lesson)
  if (!lesson) throw new Error(`La instantánea apunta a la lección ${ref.lesson}, que no existe`)
  const base = ref.from === 'lesson-end' ? lesson.endState : lesson.startState
  return finish(resolveSnapshot(base, lookup, new Set([...seen, key])))
}
