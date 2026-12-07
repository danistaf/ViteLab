/**
 * Contrato de una lección (Hito 0, HITO-0-PLAN.md §2).
 * El motor solo depende de estos tipos; las lecciones son datos que los cumplen.
 * Algunas piezas (Demo, SimEvent, Action…) se concretan en el Hito 2.
 */
import type { Track } from '../content/curriculum'

export type VisualId = string
export type ValidatorId = string

export type ImageFormat = 'png' | 'jpg' | 'webp' | 'avif' | 'svg'

export type FileEntry =
  | { kind: 'text'; content: string }
  | {
      kind: 'image'
      format: ImageFormat
      bytes: number
      /** Peso comprimido con gzip, si se conoce (solo formatos de texto como SVG) */
      gzipBytes?: number
      alt?: string
      /** Dimensiones en píxeles, si se conocen */
      width?: number
      height?: number
      /** Clave de su versión real en la app (src/content/previewImages.ts), para la vista previa */
      preview?: string
    }
  /** Carpeta vacía o generada (node_modules, dist…) */
  | { kind: 'dir' }
  /** Archivo binario que no se muestra (por ejemplo, un .gz o un .br de dist/) */
  | { kind: 'binary'; bytes: number; description: string }

/** Ruta → archivo */
export type ProjectSnapshot = Record<string, FileEntry>

export interface SnapshotPatch {
  add?: ProjectSnapshot
  remove?: string[]
  move?: [from: string, to: string][]
}

/**
 * Parche y, opcionalmente, acciones que se ejecutan después (por ejemplo un build),
 * para describir un estado sin copiar a mano lo que genera una herramienta.
 */
interface SnapshotChanges {
  patch?: SnapshotPatch
  run?: Action[]
}

export type SnapshotRef =
  | ({ from: 'empty' } & SnapshotChanges)
  | ({ from: 'lesson-end'; lesson: number } & SnapshotChanges)
  | ({ from: 'lesson-start'; lesson: number } & SnapshotChanges)

export interface Step {
  text: string
  visual?: VisualId
  highlight?: string
}

/** Eventos del simulador de Vite: alimentan las animaciones. */
export type SimEvent =
  /** dev: el navegador pide un módulo y Vite lo sirve bajo demanda */
  | { type: 'request'; path: string }
  /** dev: un archivo cambia y Vite decide cómo actualizar el navegador */
  | { type: 'hmr'; path: string; update: HmrUpdate }
  /** build: Vite procesa un módulo */
  | { type: 'transform'; path: string }
  /** build: Vite escribe un archivo en dist/ */
  | { type: 'emit'; path: string; bytes: number }
  /** preview: el servidor local entrega un archivo de dist/ */
  | { type: 'serve'; path: string }

export type HmrUpdate = 'css' | 'js' | 'full-reload' | 'none'

/** Acciones que llevan el proyecto de startState a endState (solución de un reto). */
export type Action =
  | { type: 'command'; input: string }
  | { type: 'write'; path: string; content: string }
  | { type: 'remove'; path: string }
  | { type: 'move'; from: string; to: string }
  | { type: 'mkdir'; path: string }

export type DiffKind = 'size' | 'filename' | 'lines'

export interface ComparePane {
  label: string
  content: string
  filename?: string
  bytes?: number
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
  /** Cada comando esperado puede ser un texto o una lista de alternativas válidas */
  (
    | { type: 'terminal'; expected: (string | string[])[] }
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
