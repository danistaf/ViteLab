/**
 * Proyecto virtual y terminal de la lección en curso.
 * No se guarda en localStorage: se reconstruye desde la instantánea de inicio de la lección.
 */
import { create } from 'zustand'
import { hmrUpdate } from '../engine/simulator/simulator'
import type { BuildResult } from '../engine/simulator/build'
import {
  promptFor,
  runCommand,
  sessionFor,
  type TermLine,
  type TerminalSession,
} from '../engine/terminal/terminal'
import type { HmrUpdate, ProjectSnapshot, SimEvent } from '../engine/types'
import { writeText } from '../engine/vfs/vfs'

export interface SimRun {
  /** Identificador creciente: cambia en cada ejecución para relanzar la animación */
  id: number
  mode: 'dev' | 'build' | 'preview'
  events: SimEvent[]
}

export interface HmrNotice {
  id: number
  path: string
  update: HmrUpdate
}

interface ProjectState {
  startVfs: ProjectSnapshot
  vfs: ProjectSnapshot
  session: TerminalSession
  lines: TermLine[]
  /** Comandos escritos en esta lección (para los retos de terminal) */
  history: string[]
  selected: string | null
  simRun: SimRun | null
  hmr: HmrNotice | null
  lastBuild: BuildResult | null
  load: (vfs: ProjectSnapshot) => void
  reset: () => void
  run: (input: string) => void
  editFile: (path: string, content: string) => void
  select: (path: string | null) => void
}

let counter = 0

const fresh = (vfs: ProjectSnapshot) => ({
  startVfs: vfs,
  vfs,
  session: sessionFor(vfs),
  lines: [] as TermLine[],
  history: [] as string[],
  selected: null,
  simRun: null,
  hmr: null,
  lastBuild: null,
})

export const useProjectStore = create<ProjectState>()((set, get) => ({
  ...fresh({}),

  load: (vfs) => set(fresh(vfs)),

  reset: () => set(fresh(get().startVfs)),

  run: (input) => {
    const s = get()
    const r = runCommand(input, { vfs: s.vfs, session: s.session })
    const echo: TermLine = { text: `${promptFor(s.session)} ${input}`, tone: 'input' }
    const mode =
      r.build !== undefined
        ? 'build'
        : r.session.server && !s.session.server
          ? r.session.server.kind
          : null
    set({
      vfs: r.vfs,
      session: r.session,
      lines: r.clear ? [] : [...s.lines, echo, ...r.lines],
      history: input.trim() ? [...s.history, input.trim()] : s.history,
      simRun: mode && r.events.length > 0 ? { id: ++counter, mode, events: r.events } : s.simRun,
      lastBuild: r.build ?? s.lastBuild,
      selected: s.selected && !(s.selected in r.vfs) ? null : s.selected,
    })
  },

  editFile: (path, content) => {
    const s = get()
    const vfs = writeText(s.vfs, path, content)
    const devRunning = s.session.server?.kind === 'dev'
    set({
      vfs,
      hmr: devRunning ? { id: ++counter, path, update: hmrUpdate(vfs, path) } : s.hmr,
    })
  },

  select: (selected) => set({ selected }),
}))
