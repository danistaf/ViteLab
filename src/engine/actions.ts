import { runCommand, sessionFor, type TerminalSession } from './terminal/terminal'
import type { Action, ProjectSnapshot } from './types'
import { mkdir, move, remove, writeText } from './vfs/vfs'

export interface ActionState {
  vfs: ProjectSnapshot
  session: TerminalSession
  /** Comandos escritos en la terminal (para evaluar retos de tipo terminal) */
  history: string[]
}

export function initialActionState(vfs: ProjectSnapshot): ActionState {
  return { vfs, session: sessionFor(vfs), history: [] }
}

/** Aplica la solución de un reto sobre un estado del proyecto. */
export function applyActions(state: ActionState, actions: Action[]): ActionState {
  return actions.reduce<ActionState>((s, action) => {
    switch (action.type) {
      case 'command': {
        const r = runCommand(action.input, s)
        return { vfs: r.vfs, session: r.session, history: [...s.history, action.input] }
      }
      case 'write':
        return { ...s, vfs: writeText(s.vfs, action.path, action.content) }
      case 'remove':
        return { ...s, vfs: remove(s.vfs, action.path) }
      case 'move':
        return { ...s, vfs: move(s.vfs, action.from, action.to) }
      case 'mkdir':
        return { ...s, vfs: mkdir(s.vfs, action.path) }
    }
  }, state)
}
