/**
 * Lo que el alumno lleva hecho en cada lección (borrador), guardado en localStorage.
 * Si sale de una lección sin terminarla y vuelve, sigue donde lo dejó:
 * proyecto, terminal, paso, reto y verificación. No hace falta identificarse.
 */
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { AttemptState } from '../engine/evaluator/evaluator'
import type { TermLine, TerminalSession } from '../engine/terminal/terminal'
import type { ProjectSnapshot } from '../engine/types'

export const DRAFTS_STORAGE_KEY = 'vite-explorer:lessons'
/** Líneas de terminal que se guardan como máximo */
const MAX_LINES = 300

export interface ProjectDraft {
  vfs: ProjectSnapshot
  session: TerminalSession
  lines: TermLine[]
  history: string[]
}

export interface ChallengeDraft {
  state: AttemptState
  feedback?: string
  choice: number | null
  order: string[]
}

export interface QuizDraft {
  index: number
  revealed: boolean
  state: AttemptState
  choice: number | null
}

export interface LessonDraft {
  /** Huella del contenido de la lección al guardar (si cambia, el borrador se descarta) */
  version?: string
  step: number
  project?: ProjectDraft
  challenge?: ChallengeDraft
  quiz?: QuizDraft
  verified?: { revealed: boolean }
}

interface DraftsState {
  drafts: Record<string, LessonDraft>
  saveDraft: (id: number, patch: Partial<LessonDraft>) => void
  clearDraft: (id: number) => void
  clearAll: () => void
}

export const useDraftsStore = create<DraftsState>()(
  persist(
    (set) => ({
      drafts: {},
      saveDraft: (id, patch) =>
        set((s) => {
          const prev = s.drafts[id] ?? { step: 0 }
          const next: LessonDraft = { ...prev, ...patch }
          if (next.project) {
            next.project = {
              ...next.project,
              // Al volver, ningún servidor sigue en marcha (como al reabrir la terminal)
              session: { ...next.project.session, server: null },
              lines: next.project.lines.slice(-MAX_LINES),
            }
          }
          return { drafts: { ...s.drafts, [id]: next } }
        }),
      clearDraft: (id) =>
        set((s) => {
          const drafts = { ...s.drafts }
          delete drafts[id]
          return { drafts }
        }),
      clearAll: () => set({ drafts: {} }),
    }),
    {
      name: DRAFTS_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ drafts: s.drafts }),
    },
  ),
)
