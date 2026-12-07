import { getOutline } from '../content/curriculum'
import type { Lesson, SnapshotRef } from '../engine/types'

/**
 * Carga de lecciones bajo demanda, una fase por fragmento (como enseña la lección 23).
 * Una lección parte de la instantánea de otra, así que al cargarla se cargan también
 * las fases de las lecciones a las que apuntan sus instantáneas.
 */

type PhaseModule = { lessons: Lesson[] }

const PHASE_LOADERS = import.meta.glob<PhaseModule>('./phase-*/index.ts')

/** Lecciones ya cargadas, por id */
const loaded = new Map<number, Lesson>()
/** Fases en curso o ya cargadas */
const phases = new Map<number, Promise<void>>()

function phaseKey(phase: number): string {
  return `./phase-${String(phase).padStart(2, '0')}/index.ts`
}

function loadPhase(phase: number): Promise<void> {
  let pending = phases.get(phase)
  if (!pending) {
    const loader = PHASE_LOADERS[phaseKey(phase)]
    if (!loader) return Promise.reject(new Error(`No hay lecciones para la fase ${phase}`))
    pending = loader().then((mod) => {
      for (const lesson of mod.lessons) loaded.set(lesson.id, lesson)
    })
    // Si falla la descarga, se podrá reintentar
    pending.catch(() => phases.delete(phase))
    phases.set(phase, pending)
  }
  return pending
}

function references(ref: SnapshotRef): number[] {
  return ref.from === 'empty' ? [] : [ref.lesson]
}

/** Carga una lección y todas las que necesitan sus instantáneas. */
export async function loadLesson(id: number, seen: Set<number> = new Set()): Promise<Lesson> {
  const outline = getOutline(id)
  if (!outline) throw new Error(`La lección ${id} no existe`)
  seen.add(id)
  await loadPhase(outline.phase)
  const lesson = loaded.get(id)
  if (!lesson) throw new Error(`La lección ${id} no está escrita`)
  const refs = [...references(lesson.startState), ...references(lesson.endState)]
  await Promise.all(refs.filter((r) => !seen.has(r)).map((r) => loadLesson(r, seen)))
  return lesson
}

/** Lección ya cargada (null si todavía no se ha cargado) */
export function loadedLesson(id: number): Lesson | undefined {
  return loaded.get(id)
}
