/**
 * lint-staged simulado (fase 13). Salidas de lint-staged 17.7.0 capturadas el 7 dic 2026
 * (lessons/phase-13.real.json): ejecuta las tareas de package.json "lint-staged" solo con los
 * archivos preparados (git add), y si alguna falla deja el commit sin hacer.
 *
 * Tareas admitidas: eslint [--fix] y prettier --check / --write. Con varias tareas, los
 * resultados se listan con Prettier primero: en las ejecuciones reales terminaba antes.
 */
import { commitId, gitStatus, readGitState, type GitState } from '../terminal/git'
import type { ProjectSnapshot } from '../types'
import { readText, writeText } from '../vfs/vfs'
import { formatEslint, lintFailed, runEslint } from './eslint'
import { globToRegExp } from './eslint'
import { applyWrite, formatCheck, runPrettier } from './prettier'

export interface LintStagedResult {
  vfs: ProjectSnapshot
  lines: string[]
  ok: boolean
}

/** La configuración: clave "lint-staged" de package.json o .lintstagedrc(.json) */
export function lintStagedConfig(vfs: ProjectSnapshot): Record<string, string[]> | null {
  const sources = [
    () =>
      (JSON.parse(readText(vfs, 'package.json') ?? '{}') as Record<string, unknown>)['lint-staged'],
    () => JSON.parse(readText(vfs, '.lintstagedrc') ?? 'null') as unknown,
    () => JSON.parse(readText(vfs, '.lintstagedrc.json') ?? 'null') as unknown,
  ]
  for (const read of sources) {
    let raw: unknown
    try {
      raw = read()
    } catch {
      continue
    }
    if (!raw || typeof raw !== 'object') continue
    const config: Record<string, string[]> = {}
    for (const [glob, tasks] of Object.entries(raw as Record<string, unknown>)) {
      const list = (Array.isArray(tasks) ? tasks : [tasks]).filter(
        (t): t is string => typeof t === 'string',
      )
      if (list.length) config[glob] = list
    }
    return config
  }
  return null
}

/** Sin barra, el patrón se compara con el nombre del archivo (como matchBase) */
export function stagedMatch(glob: string, path: string): boolean {
  const target = glob.includes('/') ? path : (path.split('/').pop() ?? path)
  return globToRegExp(glob.replace(/^\.\//, '')).test(target)
}

/** Archivos preparados para el commit (nuevos o modificados) */
export function stagedFiles(vfs: ProjectSnapshot, state: GitState): string[] {
  return gitStatus(vfs, state)
    .staged.filter((s) => s.kind !== 'deleted')
    .map((s) => s.path)
}

interface TaskRun {
  task: string
  ok: boolean
  output: string[]
  vfs: ProjectSnapshot
}

function runTask(task: string, files: string[], vfs: ProjectSnapshot, root: string): TaskRun {
  const [bin, ...args] = task.trim().split(/\s+/)
  if (bin === 'eslint') {
    const run = runEslint(vfs, files)
    return { task, ok: !lintFailed(run), output: formatEslint(run, root), vfs }
  }
  if (bin === 'prettier') {
    const run = runPrettier(vfs, files)
    if (args.includes('--write') || args.includes('-w')) {
      return { task, ok: true, output: [], vfs: applyWrite(vfs, run) }
    }
    const bad = run.files.some((f) => f.changed)
    return { task, ok: !bad, output: formatCheck(run), vfs }
  }
  return {
    task,
    ok: false,
    output: [`(Simulación) lint-staged no sabe ejecutar «${task}» en esta terminal.`],
    vfs,
  }
}

/** `npx lint-staged` (también desde el hook pre-commit) */
export function runLintStaged(vfs: ProjectSnapshot, root: string): LintStagedResult {
  const state = readGitState(vfs)
  if (!state) {
    return { vfs, ok: false, lines: ['✖ Current directory is not a git directory!'] }
  }
  const config = lintStagedConfig(vfs)
  if (!config || Object.keys(config).length === 0) {
    return {
      vfs,
      ok: false,
      lines: [
        '✖ No valid configuration found.',
        '(Simulación) Añade "lint-staged" a package.json con los patrones y sus tareas.',
      ],
    }
  }
  const staged = stagedFiles(vfs, state)
  if (staged.length === 0) {
    return { vfs, ok: true, lines: ['→ lint-staged could not find any staged files.'] }
  }
  const groups = Object.entries(config)
    .map(([glob, tasks]) => ({ glob, tasks, files: staged.filter((f) => stagedMatch(glob, f)) }))
    .filter((g) => g.files.length > 0)
  if (groups.length === 0) {
    return {
      vfs,
      ok: true,
      lines: ['→ lint-staged could not find any staged files matching configured tasks.'],
    }
  }

  // Las tareas trabajan con lo preparado: los cambios sin git add se apartan mientras tanto
  let work = vfs
  for (const path of staged) {
    const entry = state.index[path]
    if (entry?.kind === 'text') work = writeText(work, path, entry.content)
  }
  const runs: TaskRun[] = []
  for (const g of groups) {
    for (const task of g.tasks) {
      const r = runTask(task, g.files, work, root)
      work = r.vfs
      runs.push(r)
    }
  }
  const ordered = [
    ...runs.filter((r) => r.task.startsWith('prettier')),
    ...runs.filter((r) => !r.task.startsWith('prettier')),
  ]
  const ok = runs.every((r) => r.ok)
  const hash = commitId(`lint-staged|${state.heads[state.branch]}|${staged.join(',')}`)
  const lines = [
    '⋯ Backing up original state…',
    `✔ Done backing up original state (${hash})!`,
    '⋯ Running tasks for staged files…',
    ...groups.flatMap((g) => [
      `    ${g.glob} — ${g.files.length} file${g.files.length === 1 ? '' : 's'}`,
      ...g.tasks.map((t) => `      ⋯ ${t}`),
    ]),
    '',
    ...ordered.map((r) => `${r.ok ? '✔' : '✖'} ${r.task}`),
    '',
  ]
  if (ok) {
    lines.push(
      '✔ Done running tasks for staged files!',
      '⋯ Staging changes from tasks…',
      '✔ Done staging changes from tasks!',
      '⋯ Cleaning up temporary files…',
      '✔ Done cleaning up temporary files!',
    )
    // Lo que cambiaron las tareas (prettier --write) entra en el commit
    let next = vfs
    const index = { ...state.index }
    for (const path of staged) {
      const entry = work[path]
      if (entry && JSON.stringify(entry) !== JSON.stringify(state.index[path])) {
        next = { ...next, [path]: entry }
        index[path] = entry
      }
    }
    next = writeText(next, '.git/state.json', JSON.stringify({ ...state, index }))
    return { vfs: next, ok, lines }
  }
  lines.push(
    '✖ Failed to run tasks for staged files!',
    '↓ Skipped staging changes from tasks…',
    '⋯ Reverting to original state because of errors…',
    '✔ Done reverting to original state!',
    '⋯ Cleaning up temporary files…',
    '✔ Done cleaning up temporary files!',
  )
  const failed = ordered.filter((r) => !r.ok)
  failed.forEach((r) => {
    const output = [...r.output]
    while (output.length && output.at(-1) === '') output.pop()
    lines.push('', `✖ ${r.task}:`, ...output)
  })
  return { vfs, ok, lines }
}
