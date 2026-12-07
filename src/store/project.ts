/**
 * Proyecto virtual y terminal de la lección en curso.
 * No se guarda en localStorage: se reconstruye desde la instantánea de inicio de la lección.
 */
import { create } from 'zustand'
import { applyActions } from '../engine/actions'
import { hmrUpdate } from '../engine/simulator/simulator'
import type { BuildResult } from '../engine/simulator/build'
import {
  devConfigRestart,
  promptFor,
  runCommand,
  sessionFor,
  type TermLine,
  type TerminalSession,
} from '../engine/terminal/terminal'
import type { Action, HmrUpdate, ProjectSnapshot, SimEvent } from '../engine/types'
import { exists, isDir, mkdir, move, normalizePath, remove, writeText } from '../engine/vfs/vfs'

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
  /** Carga la lección; `restore` recupera lo que el alumno ya había hecho */
  load: (
    vfs: ProjectSnapshot,
    restore?: Pick<ProjectState, 'vfs' | 'session' | 'lines' | 'history'>,
  ) => void
  reset: () => void
  run: (input: string) => void
  editFile: (path: string, content: string) => void
  select: (path: string | null) => void
  /** Operaciones de archivos del panel Proyecto. Devuelven un mensaje de error o null. */
  createFile: (path: string) => string | null
  createDir: (path: string) => string | null
  movePath: (from: string, to: string) => string | null
  removePath: (path: string) => void
  /** Aplica acciones al proyecto (p. ej. el archivo que resulta de un reto de ordenar) */
  apply: (actions: Action[]) => void
}

/** Carpetas que genera una herramienta: no se tocan a mano */
const GENERATED = /^(node_modules|dist)(\/|$)/

const clean = (raw: string) => normalizePath(raw.trim())

function checkTarget(vfs: ProjectSnapshot, raw: string): string | null {
  const path = clean(raw)
  if (path === '') return 'Escribe una ruta, por ejemplo src/js/menu.js.'
  if (GENERATED.test(path))
    return 'node_modules/ y dist/ las generan las herramientas: no se editan a mano.'
  if (exists(vfs, path)) return `Ya existe ${path}.`
  return null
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

  load: (vfs, restore) => set({ ...fresh(vfs), ...restore }),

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
    // Como Vite: un cambio en vite.config.js reinicia el servidor de desarrollo
    const restart =
      /^vite\.config\.[jt]s$/.test(path) &&
      s.vfs[path]?.kind === 'text' &&
      s.vfs[path].content !== content
        ? devConfigRestart(vfs, s.session, new Date(), s.vfs)
        : null
    set({
      vfs,
      hmr: devRunning ? { id: ++counter, path, update: hmrUpdate(vfs, path) } : s.hmr,
      ...(restart ? { session: restart.session, lines: [...s.lines, ...restart.lines] } : {}),
    })
  },

  select: (selected) => set({ selected }),

  createFile: (raw) => {
    const s = get()
    const error = checkTarget(s.vfs, raw)
    if (error) return error
    const path = clean(raw)
    set({ vfs: writeText(s.vfs, path, ''), selected: path })
    return null
  },

  createDir: (raw) => {
    const s = get()
    const error = checkTarget(s.vfs, raw)
    if (error) return error
    const path = clean(raw)
    set({ vfs: mkdir(s.vfs, path), selected: path })
    return null
  },

  movePath: (from, raw) => {
    const s = get()
    const source = normalizePath(from)
    const target = clean(raw)
    if (target === source) return null
    if (GENERATED.test(source)) return 'Esta carpeta la genera una herramienta: no se mueve a mano.'
    if (isDir(s.vfs, source) && target.startsWith(`${source}/`))
      return 'Una carpeta no puede moverse dentro de sí misma.'
    const error = checkTarget(s.vfs, target)
    if (error) return error
    set({ vfs: move(s.vfs, source, target), selected: target })
    return null
  },

  apply: (actions) => {
    const s = get()
    const r = applyActions({ vfs: s.vfs, session: s.session, history: [] }, actions)
    set({ vfs: r.vfs, session: r.session })
  },

  removePath: (path) => {
    const s = get()
    set({ vfs: remove(s.vfs, path), selected: null })
  },
}))
