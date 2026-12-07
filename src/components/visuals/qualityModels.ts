/**
 * Modelos de las visuales de la fase 13. Todo sale del proyecto del alumno y de los
 * simuladores de ESLint, Prettier, Husky, lint-staged y GitHub Actions.
 */
import { simulateCi, type CiRun } from '../../engine/quality/ci'
import {
  eslintConfig,
  lintSource,
  lintTargets,
  type LintProblem,
} from '../../engine/quality/eslint'
import { preCommitCommands } from '../../engine/quality/husky'
import { lintStagedConfig, stagedFiles, stagedMatch } from '../../engine/quality/lintStaged'
import { runPrettier } from '../../engine/quality/prettier'
import { lineDiff, type LineChange } from '../../engine/vfs/diff'
import { publishState, readGitState } from '../../engine/terminal/git'
import type { ProjectSnapshot } from '../../engine/types'
import { isDir, readText } from '../../engine/vfs/vfs'

export interface EslintReport {
  /** Hay eslint.config.js */
  configured: boolean
  files: string[]
  problems: LintProblem[]
}

/** Lección 46: lo que diría npm run lint, con dos interruptores de la configuración */
export function eslintReport(
  vfs: ProjectSnapshot,
  options: { browserGlobals?: boolean; ignoreDist?: boolean } = {},
): EslintReport {
  const found = eslintConfig(vfs)
  // Sin configuración se enseña lo que haría la del curso
  const base = found ?? {
    path: 'eslint.config.js',
    packages: [],
    recommended: true,
    browserGlobals: true,
    nodeGlobals: false,
    ignores: ['dist'],
    files: ['**/*.js'],
  }
  const config = {
    ...base,
    browserGlobals: options.browserGlobals ?? base.browserGlobals,
    ignores:
      options.ignoreDist === undefined
        ? base.ignores
        : options.ignoreDist
          ? [...new Set([...base.ignores, 'dist'])]
          : base.ignores.filter((i) => i !== 'dist'),
  }
  const files = lintTargets(vfs, config)
  return {
    configured: !!found,
    files,
    problems: files.flatMap((p) => lintSource(p, readText(vfs, p) ?? '', config)),
  }
}

export interface PrettierChange {
  path: string
  exact: boolean
  diff: LineChange[]
}

/** Lección 47: lo que cambiaría prettier --write en el proyecto */
export function prettierChanges(vfs: ProjectSnapshot): {
  checked: number
  changes: PrettierChange[]
} {
  const run = runPrettier(vfs)
  return {
    checked: run.files.length,
    changes: run.files
      .filter((f) => f.changed)
      .map((f) => ({
        path: f.path,
        exact: f.exact,
        diff: lineDiff(readText(vfs, f.path) ?? '', f.output),
      })),
  }
}

/** Las líneas que cambian con una de contexto alrededor; null marca un salto (⋯) */
export function visibleDiff(diff: LineChange[]): (LineChange | null)[] {
  const keep = diff.map((_, i) =>
    [diff[i - 1], diff[i], diff[i + 1]].some((x) => x && x.type !== 'same'),
  )
  const out: (LineChange | null)[] = []
  diff.forEach((d, i) => {
    if (!keep[i]) return
    if (out.length > 0 && !keep[i - 1]) out.push(null)
    out.push(d)
  })
  return out
}

export interface HookState {
  hasRepo: boolean
  huskyInstalled: boolean
  /** Git busca los hooks en .husky/_ */
  active: boolean
  /** Órdenes de .husky/pre-commit (null: no hay hook) */
  commands: string[] | null
  scripts: Record<string, string>
}

/** Lección 48: qué pasaría al hacer git commit */
export function hookState(vfs: ProjectSnapshot): HookState {
  const state = readGitState(vfs)
  let scripts: Record<string, string>
  try {
    scripts =
      (JSON.parse(readText(vfs, 'package.json') ?? '{}') as { scripts?: Record<string, string> })
        .scripts ?? {}
  } catch {
    scripts = {}
  }
  return {
    hasRepo: !!state,
    huskyInstalled: isDir(vfs, 'node_modules/husky'),
    active: state?.hooksPath === '.husky/_',
    commands: preCommitCommands(vfs),
    scripts,
  }
}

/** Qué hace una orden del hook, en palabras */
export function describeHookCommand(command: string, scripts: Record<string, string>): string {
  const m = /^npm (?:run )?(\S+)$/.exec(command.trim())
  if (m) {
    const name = m[1] === 't' ? 'test' : m[1]!
    return name in scripts
      ? `ejecuta el script ${name}: ${scripts[name]}`
      : `falla: no hay script "${name}" en package.json`
  }
  if (/^npx lint-staged$/.test(command.trim())) {
    return 'ejecuta lint-staged con los archivos preparados'
  }
  return 'una orden de la terminal'
}

export interface StagedRow {
  path: string
  /** Patrones que coinciden y sus tareas */
  tasks: { glob: string; task: string }[]
}

/** Lección 49: archivos preparados y las tareas que les tocan */
export function stagedTasks(vfs: ProjectSnapshot): {
  config: Record<string, string[]> | null
  rows: StagedRow[]
  hasRepo: boolean
} {
  const state = readGitState(vfs)
  const config = lintStagedConfig(vfs)
  if (!state) return { config, rows: [], hasRepo: false }
  const rows = stagedFiles(vfs, state).map((path) => ({
    path,
    tasks: Object.entries(config ?? {}).flatMap(([glob, tasks]) =>
      stagedMatch(glob, path) ? tasks.map((task) => ({ glob, task })) : [],
    ),
  }))
  return { config, rows, hasRepo: true }
}

/** Lección 50: el workflow con lo que hay en GitHub (y, si se pide, con un error colado) */
export function ciChecks(
  vfs: ProjectSnapshot,
  sneakError = false,
): {
  published: { id: string; message: string } | null
  /** Commits de la rama que todavía no están en GitHub */
  unpushed: number
  run: CiRun | null
} {
  const state = publishState(vfs)
  const pub = state?.published
  const unpushed = state?.unpushed.length ?? 0
  if (!pub) return { published: null, unpushed, run: null }
  let tree = pub.tree
  if (sneakError) {
    const path =
      Object.keys(tree)
        .filter((p) => p.startsWith('src/') && p.endsWith('.js'))
        .sort()[0] ?? 'src/js/main.js'
    tree = {
      ...tree,
      [path]: { kind: 'text', content: `${readText(tree, path) ?? ''}\nconst sinUsar = 1\n` },
    }
  }
  return { published: { id: pub.id, message: pub.message }, unpushed, run: simulateCi(tree) }
}
