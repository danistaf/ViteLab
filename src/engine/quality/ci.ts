/**
 * Ejecución simulada de un workflow de GitHub Actions (lección 50). Como en Actions, los pasos
 * van en orden y el primero que falla para el job: los siguientes no se ejecutan.
 *
 * No hay captura de una ejecución real en GitHub: cada paso se resuelve con los simuladores del
 * curso (ESLint, Prettier, build y Vitest) sobre los archivos de un commit. Los paquetes son
 * los de package.json, como después de npm ci.
 */
import { configBaseFor } from '../config/viteConfig'
import { simulateBuild } from '../simulator/build'
import { npmInstallPackages } from '../terminal/npmPackages'
import { runVitest } from '../test/vitest'
import type { ProjectSnapshot } from '../types'
import { readText } from '../vfs/vfs'
import { runEslint } from './eslint'
import { runPrettier } from './prettier'

export interface WorkflowStep {
  name: string
  run?: string
  uses?: string
}

export interface CiStep extends WorkflowStep {
  status: 'ok' | 'fail' | 'skipped'
  /** Qué ha pasado, en una línea */
  detail?: string
}

export interface CiRun {
  workflow: string
  steps: CiStep[]
  ok: boolean
}

const unquote = (s: string) => s.trim().replace(/^(['"])(.*)\1$/, '$2')

/** Los pasos de un workflow (lista steps:, con name, run y uses) */
export function workflowSteps(yaml: string): WorkflowStep[] {
  const lines = yaml.split(/\r?\n/)
  const start = lines.findIndex((l) => /^\s*steps:\s*$/.test(l))
  if (start === -1) return []
  const steps: WorkflowStep[] = []
  let current: WorkflowStep | null = null
  let itemIndent = -1
  for (const raw of lines.slice(start + 1)) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue
    const indent = raw.length - raw.trimStart().length
    const item = /^(\s*)-\s+(.*)$/.exec(raw)
    if (item && (itemIndent === -1 || item[1]!.length === itemIndent)) {
      itemIndent = item[1]!.length
      current = { name: '' }
      steps.push(current)
      const kv = /^(name|run|uses):\s*(.*)$/.exec(item[2]!)
      if (kv) current[kv[1] as 'name' | 'run' | 'uses'] = unquote(kv[2]!)
      continue
    }
    if (itemIndent !== -1 && indent <= itemIndent) break
    const kv = /^\s*(name|run|uses):\s*(.*)$/.exec(raw)
    if (current && kv && indent === itemIndent + 2) {
      current[kv[1] as 'name' | 'run' | 'uses'] = unquote(kv[2]!)
    }
  }
  for (const s of steps) if (!s.name) s.name = s.uses ?? s.run ?? 'Paso'
  return steps
}

/** El workflow que construye y publica (el del curso) */
export function deployWorkflow(tree: ProjectSnapshot): string | null {
  return (
    Object.keys(tree)
      .filter((p) => p.startsWith('.github/workflows/') && /\.ya?ml$/.test(p))
      .sort()
      .find((p) => /npm run build/.test(readText(tree, p) ?? '')) ?? null
  )
}

function declared(tree: ProjectSnapshot): Set<string> {
  try {
    const pkg = JSON.parse(readText(tree, 'package.json') ?? '{}') as {
      dependencies?: Record<string, string>
      devDependencies?: Record<string, string>
    }
    return new Set(Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }))
  } catch {
    return new Set()
  }
}

function scriptsOf(tree: ProjectSnapshot): Record<string, string> {
  try {
    return (
      (JSON.parse(readText(tree, 'package.json') ?? '{}') as { scripts?: Record<string, string> })
        .scripts ?? {}
    )
  } catch {
    return {}
  }
}

/** Resultado de una orden run: */
function runStep(command: string, tree: ProjectSnapshot): { ok: boolean; detail: string } {
  const scripts = scriptsOf(tree)
  let cmd = command.trim()
  const npmRun = /^npm (?:run )?(\S+)$/.exec(cmd)
  if (npmRun && npmRun[1] !== 'ci' && npmRun[1] !== 'install') {
    const name = npmRun[1] === 't' ? 'test' : npmRun[1]!
    if (!(name in scripts)) return { ok: false, detail: `npm error Missing script: "${name}"` }
    cmd = scripts[name]!
  }
  cmd = cmd.replace(/^npx\s+/, '')
  const [bin, ...args] = cmd.split(/\s+/)
  const packages = declared(tree)
  if (/^npm (ci|install|i)$/.test(command.trim())) {
    return readText(tree, 'package.json') === undefined
      ? { ok: false, detail: 'No hay package.json.' }
      : { ok: true, detail: `Instala ${packages.size} paquetes de package.json.` }
  }
  if (bin === 'eslint') {
    const targets = args.filter((a) => !a.startsWith('-'))
    const run = runEslint(tree, targets.length ? targets : ['.'], (p) => packages.has(p))
    if (run.kind === 'no-eslint') return { ok: false, detail: 'eslint no está en package.json.' }
    if (run.kind === 'no-config') return { ok: false, detail: 'Falta eslint.config.js.' }
    if (run.kind === 'missing-package') {
      return { ok: false, detail: `Cannot find package '${run.pkg}'` }
    }
    const first = run.problems[0]
    return first
      ? {
          ok: false,
          detail: `${run.problems.length} error${run.problems.length === 1 ? '' : 'es'}. ${first.path} ${first.line}:${first.column} ${first.message}`,
        }
      : { ok: true, detail: `${run.files.length} archivos sin problemas.` }
  }
  if (bin === 'prettier' && args.includes('--check')) {
    if (!packages.has('prettier')) return { ok: false, detail: 'prettier no está en package.json.' }
    const targets = args.filter((a) => !a.startsWith('-'))
    const bad = runPrettier(tree, targets.length ? targets : ['.']).files.filter((f) => f.changed)
    return bad.length
      ? { ok: false, detail: `Sin formato: ${bad.map((f) => f.path).join(', ')}` }
      : { ok: true, detail: 'All matched files use Prettier code style!' }
  }
  if (bin === 'vite' && args[0] === 'build') {
    const build = simulateBuild(tree, {
      base: configBaseFor(tree, { command: 'build', mode: 'production' }),
    })
    return build.ok
      ? { ok: true, detail: `dist/ con ${Object.keys(build.dist).length} archivos.` }
      : { ok: false, detail: build.errors[0] ?? 'El build falla.' }
  }
  if (bin === 'vitest') {
    const run = runVitest(tree)
    return run.failed || run.empty
      ? { ok: false, detail: run.empty ? 'No hay pruebas.' : `${run.failed} pruebas fallan.` }
      : { ok: true, detail: `${run.passed} pruebas pasan.` }
  }
  return { ok: true, detail: '(Este paso no se simula: se da por correcto.)' }
}

/** Ejecuta el workflow de despliegue con los archivos de un commit */
export function simulateCi(commit: ProjectSnapshot): CiRun | null {
  let tree = commit
  const workflow = deployWorkflow(tree)
  if (!workflow) return null
  const steps: CiStep[] = []
  let failed = false
  for (const step of workflowSteps(readText(tree, workflow) ?? '')) {
    if (failed) {
      steps.push({ ...step, status: 'skipped' })
      continue
    }
    if (!step.run) {
      steps.push({ ...step, status: 'ok' })
      continue
    }
    const r = runStep(step.run, tree)
    // npm ci deja node_modules con lo que pide package.json (lo necesita el build)
    if (r.ok && /^npm (ci|install|i)$/.test(step.run.trim())) {
      tree = npmInstallPackages(tree, [], true).vfs
    }
    steps.push({ ...step, status: r.ok ? 'ok' : 'fail', detail: r.detail })
    if (!r.ok) failed = true
  }
  return { workflow, steps, ok: !failed }
}

/** ¿El workflow revisa ESLint y Prettier antes del build? */
export function checksBeforeBuild(tree: ProjectSnapshot): { lint: boolean; format: boolean } {
  const workflow = deployWorkflow(tree)
  if (!workflow) return { lint: false, format: false }
  const steps = workflowSteps(readText(tree, workflow) ?? '')
  const build = steps.findIndex((s) => /npm run build|vite build/.test(s.run ?? ''))
  const before = build === -1 ? [] : steps.slice(0, build)
  const scripts = scriptsOf(tree)
  const expand = (run = '') => {
    const m = /^npm run (\S+)$/.exec(run.trim())
    return m ? (scripts[m[1]!] ?? run) : run
  }
  return {
    lint: before.some((s) => /\beslint\b/.test(expand(s.run))),
    format: before.some((s) => /\bprettier\b.*--check|--check.*\bprettier\b/.test(expand(s.run))),
  }
}
