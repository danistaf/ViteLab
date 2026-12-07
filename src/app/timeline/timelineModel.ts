/**
 * Timeline del proyecto: instantáneas de mi-web al terminar algunas lecciones clave.
 * Es una vista de solo lectura sobre los endState que ya existen; no guarda datos propios.
 */
import type { Track } from '../../content/curriculum'
import { resolveSnapshot, type LessonLookup } from '../../engine/snapshots/resolve'
import type { ProjectSnapshot } from '../../engine/types'
import { diffSnapshots, type SnapshotDiff } from '../../engine/vfs/diff'

export interface TimelineStop {
  /** Lección al final de la cual se toma la instantánea */
  lesson: number
  headline: string
  track: Track
  /** Parada con la que se compara (la anterior de su mismo camino) */
  compareTo?: number
}

/**
 * Itinerario núcleo y desvíos avanzados. Las fases avanzadas salen del núcleo
 * (la 28 del final de la 27 y la 46 del final de la 45), así que se comparan con esa parada.
 */
export const TIMELINE_STOPS: readonly TimelineStop[] = [
  { lesson: 3, headline: 'Proyecto recién creado', track: 'core' },
  { lesson: 4, headline: 'Estructura del curso', track: 'core', compareTo: 3 },
  { lesson: 8, headline: 'Primer build', track: 'core', compareTo: 4 },
  { lesson: 14, headline: 'Publicado en GitHub Pages', track: 'core', compareTo: 8 },
  { lesson: 19, headline: 'CSS para todos los navegadores', track: 'core', compareTo: 14 },
  { lesson: 23, headline: 'JavaScript en módulos', track: 'core', compareTo: 19 },
  { lesson: 27, headline: 'Imágenes optimizadas', track: 'core', compareTo: 23 },
  { lesson: 32, headline: 'Configuración avanzada', track: 'advanced', compareTo: 27 },
  { lesson: 39, headline: 'Arquitectura ordenada', track: 'advanced', compareTo: 32 },
  { lesson: 45, headline: 'Web multipágina', track: 'core', compareTo: 27 },
  { lesson: 50, headline: 'Calidad automatizada', track: 'advanced', compareTo: 45 },
  { lesson: 54, headline: 'Rendimiento medido', track: 'advanced', compareTo: 50 },
  { lesson: 58, headline: 'Proyecto final', track: 'core', compareTo: 45 },
]

/** Lo que genera una herramienta o guarda Git: no es código del alumno */
const HIDDEN = /^(node_modules|dist|\.git|\.husky\/_)(\/|$)/

/** El proyecto sin node_modules/, dist/ ni los datos internos de Git */
export function visibleProject(vfs: ProjectSnapshot): ProjectSnapshot {
  return Object.fromEntries(Object.entries(vfs).filter(([path]) => !HIDDEN.test(path)))
}

export interface StopView {
  vfs: ProjectSnapshot
  /** El proyecto tal cual, para la vista previa */
  full: ProjectSnapshot
  files: number
  /** Cambios de archivos (no de carpetas) respecto a la parada anterior de su camino */
  changes: SnapshotDiff | null
  hasDist: boolean
}

const onlyFiles = (vfs: ProjectSnapshot) => (path: string) => vfs[path]?.kind !== 'dir'

export function stopView(stop: TimelineStop, lookup: LessonLookup): StopView {
  const endOf = (id: number) => {
    const lesson = lookup(id)
    if (!lesson) throw new Error(`Falta la lección ${id}`)
    return resolveSnapshot(lesson.endState, lookup)
  }
  const full = endOf(stop.lesson)
  const vfs = visibleProject(full)
  let changes: SnapshotDiff | null = null
  if (stop.compareTo !== undefined) {
    const before = visibleProject(endOf(stop.compareTo))
    const diff = diffSnapshots(before, vfs)
    changes = {
      added: diff.added.filter(onlyFiles(vfs)),
      removed: diff.removed.filter(onlyFiles(before)),
      modified: diff.modified.filter(onlyFiles(vfs)),
    }
  }
  return {
    vfs,
    full,
    files: Object.values(vfs).filter((e) => e.kind !== 'dir').length,
    changes,
    hasDist: Object.keys(full).some((p) => p.startsWith('dist/')),
  }
}
