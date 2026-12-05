import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { LearningMetrics } from '../engine/types'

export const PROGRESS_STORAGE_KEY = 'vite-explorer:progress'
/** Subir este número y ampliar `migrateProgress` si cambia la forma de los datos guardados. */
export const PROGRESS_SCHEMA_VERSION = 1

export interface ProgressData {
  /** Lecciones superadas, en orden de superación */
  completed: number[]
  /** Lecciones superadas tras ver la solución: "para repasar" */
  review: number[]
  /** Métricas por lección; la clave es el id como texto */
  metrics: Record<string, LearningMetrics>
}

interface ProgressActions {
  completeLesson: (id: number, options?: { review?: boolean }) => void
  recordAttempt: (id: number) => void
  recordHint: (id: number) => void
  resetProgress: () => void
}

export type ProgressState = ProgressData & ProgressActions

const emptyProgress = (): ProgressData => ({ completed: [], review: [], metrics: {} })

const emptyMetrics = (): LearningMetrics => ({ attempts: 0, hintsUsed: 0 })

function updateMetrics(
  metrics: ProgressData['metrics'],
  id: number,
  change: (m: LearningMetrics) => LearningMetrics,
): ProgressData['metrics'] {
  const key = String(id)
  return { ...metrics, [key]: change(metrics[key] ?? emptyMetrics()) }
}

/** Migra datos guardados con un esquema anterior. Hoy solo existe la versión 1. */
export function migrateProgress(persisted: unknown, version: number): ProgressData {
  if (version === PROGRESS_SCHEMA_VERSION && persisted && typeof persisted === 'object') {
    return { ...emptyProgress(), ...(persisted as Partial<ProgressData>) }
  }
  // Versión desconocida: empezar de cero antes que romper la aplicación.
  return emptyProgress()
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      ...emptyProgress(),

      completeLesson: (id, options) =>
        set((s) => ({
          completed: s.completed.includes(id) ? s.completed : [...s.completed, id],
          review: options?.review
            ? s.review.includes(id)
              ? s.review
              : [...s.review, id]
            : s.review.filter((r) => r !== id),
          metrics: updateMetrics(s.metrics, id, (m) => ({
            ...m,
            completedAt: m.completedAt ?? new Date().toISOString(),
          })),
        })),

      recordAttempt: (id) =>
        set((s) => ({
          metrics: updateMetrics(s.metrics, id, (m) => ({ ...m, attempts: m.attempts + 1 })),
        })),

      recordHint: (id) =>
        set((s) => ({
          metrics: updateMetrics(s.metrics, id, (m) => ({ ...m, hintsUsed: m.hintsUsed + 1 })),
        })),

      resetProgress: () => set(emptyProgress()),
    }),
    {
      name: PROGRESS_STORAGE_KEY,
      version: PROGRESS_SCHEMA_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (s): ProgressData => ({
        completed: s.completed,
        review: s.review,
        metrics: s.metrics,
      }),
      migrate: migrateProgress,
    },
  ),
)

/** JSON descargable con las métricas de aprendizaje. No se envía a ningún sitio. */
export function exportProgressJSON(data: ProgressData, now = new Date()): string {
  return JSON.stringify(
    {
      app: 'Vite Explorer',
      schemaVersion: PROGRESS_SCHEMA_VERSION,
      exportedAt: now.toISOString(),
      completed: [...data.completed].sort((a, b) => a - b),
      review: [...data.review].sort((a, b) => a - b),
      metrics: data.metrics,
    },
    null,
    2,
  )
}
