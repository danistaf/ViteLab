/**
 * Husky simulado (fase 13). Comportamiento real de Husky 9.1.7 (7 dic 2026):
 * `npx husky init` no escribe nada en la terminal, crea .husky/pre-commit con «npm test»,
 * añade "prepare": "husky" a los scripts y apunta core.hooksPath de Git a .husky/_, donde deja
 * los archivos de HUSKY_FILES (con un .gitignore que los deja fuera del repositorio).
 */
import { HUSKY_FILES } from '../../content/qualityFiles'
import { readGitState } from '../terminal/git'
import type { ProjectSnapshot } from '../types'
import { readText, writeText } from '../vfs/vfs'

export const HUSKY_HOOKS_PATH = '.husky/_'
export const PRE_COMMIT = '.husky/pre-commit'

/** Lo que hace `husky` (el script prepare): crea .husky/_ y activa los hooks en Git */
export function huskySetup(vfs: ProjectSnapshot): ProjectSnapshot {
  const state = readGitState(vfs)
  if (!state) return vfs
  let next = vfs
  for (const [path, content] of Object.entries(HUSKY_FILES)) next = writeText(next, path, content)
  return writeText(
    next,
    '.git/state.json',
    JSON.stringify({ ...state, hooksPath: HUSKY_HOOKS_PATH }),
  )
}

/** `npx husky init` */
export function huskyInit(vfs: ProjectSnapshot): {
  vfs: ProjectSnapshot
  lines: string[]
  ok: boolean
} {
  if (!readGitState(vfs)) return { vfs, ok: false, lines: [".git can't be found"] }
  let next = writeText(vfs, PRE_COMMIT, 'npm test\n')
  try {
    const pkg = JSON.parse(readText(next, 'package.json') ?? '{}') as {
      scripts?: Record<string, string>
    }
    pkg.scripts = { ...pkg.scripts, prepare: 'husky' }
    next = writeText(next, 'package.json', `${JSON.stringify(pkg, null, 2)}\n`)
  } catch {
    // package.json roto: husky init falla al leerlo; aquí se deja como está
  }
  return { vfs: huskySetup(next), ok: true, lines: [] }
}

/**
 * Órdenes del hook pre-commit si Git lo va a ejecutar (hooks activos y .husky/pre-commit
 * existe), o null si no hay hook.
 */
export function preCommitCommands(vfs: ProjectSnapshot): string[] | null {
  const state = readGitState(vfs)
  if (state?.hooksPath !== HUSKY_HOOKS_PATH) return null
  if (readText(vfs, `${HUSKY_HOOKS_PATH}/pre-commit`) === undefined) return null
  const script = readText(vfs, PRE_COMMIT)
  if (script === undefined) return null
  return script
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
}
