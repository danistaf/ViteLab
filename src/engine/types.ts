/**
 * Contrato de una lección (Hito 0, HITO-0-PLAN.md §2).
 * El motor solo depende de estos tipos; las lecciones son datos que los cumplen.
 * Algunas piezas (Demo, SimEvent, Action…) se concretan en el Hito 2.
 */
import type { Track } from '../content/curriculum'

export type VisualId = string
export type ValidatorId = string

export type FileEntry =
  | { kind: 'text'; content: string }
  | {
      kind: 'image'
      format: 'png' | 'jpg' | 'webp' | 'avif' | 'svg'
      bytes: number
      alt?: string
    }

/** Ruta → archivo */
export type ProjectSnapshot = Record<string, FileEntry>

export interface SnapshotPatch {
  add?: ProjectSnapshot
  remove?: string[]
  move?: [from: string, to: string][]
}

export type SnapshotRef =
  | { from: 'empty'; patch?: SnapshotPatch }
  | { from: 'lesson-end'; lesson: number; patch?: SnapshotPatch }
  | { from: 'lesson-start'; lesson: number; patch?: SnapshotPatch }

export interface Step {
  text: string
  visual?: VisualId
  highlight?: string
}

/** Se concreta en el Hito 2 (simulador). */
export interface SimEvent {
  type: string
  [key: string]: unknown
}

/** Se concreta en el Hito 2 (vfs y terminal). */
export interface Action {
  type: string
  [key: string]: unknown
}

export type DiffKind = 'size' | 'filename' | 'lines'

export interface ComparePane {
  label: string
  content: string
}

export type Demo =
  | {
      type: 'compare'
      left: ComparePane
      right: ComparePane
      control: 'toggle' | 'slider'
      highlight?: DiffKind[]
    }
  | { type: 'simulator'; mode: 'dev' | 'build' | 'preview'; script: SimEvent[] }
  | { type: 'terminal'; commands: string[] }
  | { type: 'visual'; visual: VisualId }

export type Hints = [string, string, string]

export interface ChallengeBase {
  prompt: string
  hints: Hints
  solution: { explanation: string; actions: Action[] }
}

export type Challenge = ChallengeBase &
  (
    | { type: 'terminal'; expected: string[] }
    | { type: 'edit-file'; file: string; validator: ValidatorId }
    | { type: 'arrange'; items: string[]; correctOrder: string[] }
    | { type: 'predict'; question: string; options: string[]; answer: number }
    | { type: 'config'; file: string; requiredKeys: string[] }
  )

export interface Check {
  question: string
  options: string[]
  answer: number
  explanation: string
  hints: Hints
}

export interface PresenterNotes {
  keyIdea: string
  liveDemo: string
  commonMistake: string
  minutes: number
}

export interface Lesson {
  id: number
  phase: number
  title: string
  track: Track
  optional?: boolean
  objective: string
  steps: Step[]
  startState: SnapshotRef
  endState: SnapshotRef
  demo: Demo
  challenge: Challenge
  verification: Check[]
  presenter: PresenterNotes
  unlocks: number | null
  /** Solo para la lección ficticia de prueba del layout (Hito 1). */
  placeholder?: boolean
}

export interface LearningMetrics {
  attempts: number
  hintsUsed: number
  /** Fecha ISO, no Date, para poder guardarla en localStorage */
  completedAt?: string
}
