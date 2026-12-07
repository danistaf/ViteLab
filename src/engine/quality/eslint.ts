/**
 * ESLint simulado (fase 13). Las salidas imitan las de ESLint 10.16.0 con @eslint/js 10.0.1 y
 * globals 17.15.0, capturadas el 7 dic 2026 en el proyecto del final de la lección 45
 * (lessons/phase-13.real.json).
 *
 * Es un conjunto cerrado de casos, no un ESLint completo:
 * - Lee eslint.config.js: si existe, qué paquetes importa, si activa js/recommended, si declara
 *   globals.browser (o globals.node) y si ignora dist con globalIgnores o ignores.
 * - De las reglas recomendadas comprueba dos, las que más salen en un proyecto así:
 *   no-unused-vars (imports, funciones, clases y variables que no se usan) y no-undef (solo
 *   para los nombres del navegador o de Node cuando faltan sus globals).
 * - Los archivos de dist/ se dan por correctos: es código generado.
 */
import type { ProjectSnapshot } from '../types'
import { isDir, readText } from '../vfs/vfs'
import { declarations, isUsed, lineCol, maskJs, references } from './jsScan'

export const ESLINT_VERSION = '10.16.0'
export const ESLINT_CONFIG_FILES = ['eslint.config.js', 'eslint.config.mjs']

/** Nombres que solo existen en el navegador (globals.browser) */
export const BROWSER_GLOBALS = [
  'document',
  'window',
  'console',
  'navigator',
  'location',
  'history',
  'localStorage',
  'sessionStorage',
  'fetch',
  'alert',
  'confirm',
  'prompt',
  'setTimeout',
  'setInterval',
  'clearTimeout',
  'clearInterval',
  'requestAnimationFrame',
  'customElements',
  'HTMLElement',
  'Event',
  'CustomEvent',
  'FormData',
  'URL',
  'URLSearchParams',
  'IntersectionObserver',
  'matchMedia',
  'performance',
]

/** Nombres de Node (globals.node) */
export const NODE_GLOBALS = [
  'console',
  'process',
  'Buffer',
  '__dirname',
  '__filename',
  'global',
  'require',
  'module',
  'setTimeout',
  'setInterval',
  'clearTimeout',
  'clearInterval',
  'URL',
  'URLSearchParams',
  'fetch',
  'performance',
]

export interface EslintConfig {
  path: string
  /** Paquetes que importa (sin eslint/config, que viene con eslint) */
  packages: string[]
  recommended: boolean
  browserGlobals: boolean
  nodeGlobals: boolean
  /** Carpetas o archivos ignorados (globalIgnores o ignores) */
  ignores: string[]
  /** Patrones de files (por defecto, todos los .js) */
  files: string[]
}

export interface LintProblem {
  path: string
  line: number
  column: number
  message: string
  rule: 'no-unused-vars' | 'no-undef'
}

export type LintRun =
  | { kind: 'no-config' }
  | { kind: 'missing-package'; pkg: string; config: string }
  | { kind: 'no-eslint' }
  | { kind: 'done'; config: EslintConfig; files: string[]; problems: LintProblem[] }

const listOf = (src: string) =>
  [...src.matchAll(/['"`]([^'"`]+)['"`]/g)].map((m) => m[1]!.replace(/\/+$/, ''))

/** La configuración plana del proyecto, o null si no hay eslint.config.js */
export function eslintConfig(vfs: ProjectSnapshot): EslintConfig | null {
  const path = ESLINT_CONFIG_FILES.find((p) => readText(vfs, p) !== undefined)
  if (!path) return null
  // Sin comentarios: lo que está comentado no cuenta
  const src = maskJs(readText(vfs, path)!, false)
  const packages = [...src.matchAll(/^\s*import\s[^'"]*from\s*['"]([^'"]+)['"]/gm)]
    .map((m) => m[1]!)
    .filter((p) => !p.startsWith('.') && !p.startsWith('eslint/') && p !== 'eslint')
    .map((p) => (p.startsWith('@') ? p.split('/').slice(0, 2).join('/') : p.split('/')[0]!))
  const ignores: string[] = []
  for (const m of src.matchAll(/globalIgnores\(\s*\[([^\]]*)\]/g)) ignores.push(...listOf(m[1]!))
  for (const m of src.matchAll(/\{\s*ignores:\s*\[([^\]]*)\]\s*,?\s*\}/g)) {
    ignores.push(...listOf(m[1]!))
  }
  const files = [...src.matchAll(/\bfiles:\s*\[([^\]]*)\]/g)].flatMap((m) => listOf(m[1]!))
  return {
    path,
    packages: [...new Set(packages)],
    recommended: /['"]js\/recommended['"]|js\.configs\.recommended/.test(src),
    browserGlobals: /globals\.browser\b/.test(src),
    nodeGlobals: /globals\.node\b/.test(src),
    ignores,
    files: files.length ? files : ['**/*.js', '**/*.mjs', '**/*.cjs'],
  }
}

/** Patrón de archivos (** / * / {a,b}) a expresión regular */
export function globToRegExp(glob: string): RegExp {
  let re = ''
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i]!
    if (c === '*' && glob[i + 1] === '*') {
      re += glob[i + 2] === '/' ? '(?:.*/)?' : '.*'
      i += glob[i + 2] === '/' ? 2 : 1
    } else if (c === '*') re += '[^/]*'
    else if (c === '?') re += '[^/]'
    else if (c === '{') {
      const end = glob.indexOf('}', i)
      re += `(?:${glob
        .slice(i + 1, end)
        .split(',')
        .map((p) => p.replace(/[.+^$()|[\]\\]/g, '\\$&'))
        .join('|')})`
      i = end
    } else re += c.replace(/[.+^$()|[\]\\]/g, '\\$&')
  }
  return new RegExp(`^${re}$`)
}

const ALWAYS_IGNORED = (p: string) =>
  p.startsWith('node_modules/') || p.includes('/node_modules/') || p.startsWith('.git/')

function ignoredBy(config: EslintConfig, path: string): boolean {
  return config.ignores.some((pattern) => {
    if (!/[*?{]/.test(pattern)) return path === pattern || path.startsWith(`${pattern}/`)
    return globToRegExp(pattern).test(path)
  })
}

/** Archivos JavaScript que revisaría `eslint <destinos>` */
export function lintTargets(
  vfs: ProjectSnapshot,
  config: EslintConfig,
  targets: string[] = ['.'],
): string[] {
  const matchers = config.files.map(globToRegExp)
  const all = Object.keys(vfs)
    .filter((p) => vfs[p]?.kind === 'text' && /\.(c|m)?js$/.test(p))
    .filter((p) => !ALWAYS_IGNORED(p) && !ignoredBy(config, p))
    .filter((p) => matchers.some((m) => m.test(p)))
  const wanted = targets.map((t) => t.replace(/^\.\//, '').replace(/\/+$/, ''))
  return all
    .filter((p) => wanted.some((t) => t === '.' || t === '' || p === t || p.startsWith(`${t}/`)))
    .sort()
}

/** Problemas de un archivo con la configuración dada */
export function lintSource(path: string, src: string, config: EslintConfig): LintProblem[] {
  if (!config.recommended || path.startsWith('dist/')) return []
  const code = maskJs(src)
  const problems: LintProblem[] = []
  const decls = declarations(code)
  for (const d of decls) {
    if (d.exported || isUsed(code, d)) continue
    const { line, column } = lineCol(src, d.index)
    problems.push({
      path,
      line,
      column,
      rule: 'no-unused-vars',
      message:
        d.kind === 'variable' && d.assigned
          ? `'${d.name}' is assigned a value but never used`
          : `'${d.name}' is defined but never used`,
    })
  }
  const defined = new Set<string>([
    ...decls.map((d) => d.name),
    ...(config.browserGlobals ? BROWSER_GLOBALS : []),
    ...(config.nodeGlobals ? NODE_GLOBALS : []),
  ])
  const candidates = new Set([...BROWSER_GLOBALS, ...NODE_GLOBALS])
  for (const name of candidates) {
    if (defined.has(name)) continue
    for (const at of references(code, name)) {
      const { line, column } = lineCol(src, at)
      problems.push({ path, line, column, rule: 'no-undef', message: `'${name}' is not defined` })
    }
  }
  return problems.sort((a, b) => a.line - b.line || a.column - b.column)
}

/**
 * `eslint <destinos>`. `hasPackage` dice si un paquete está en node_modules (en GitHub Actions,
 * después de npm ci, son los de package.json).
 */
export function runEslint(
  vfs: ProjectSnapshot,
  targets: string[] = ['.'],
  hasPackage: (pkg: string) => boolean = (pkg) => isDir(vfs, `node_modules/${pkg}`),
): LintRun {
  if (!hasPackage('eslint')) return { kind: 'no-eslint' }
  const config = eslintConfig(vfs)
  if (!config) return { kind: 'no-config' }
  const missing = config.packages.find((p) => !hasPackage(p))
  if (missing) return { kind: 'missing-package', pkg: missing, config: config.path }
  const files = lintTargets(vfs, config, targets)
  const problems = files.flatMap((p) => lintSource(p, readText(vfs, p) ?? '', config))
  return { kind: 'done', config, files, problems }
}

/** Errores de una ejecución (para saber si el comando termina con código 1) */
export function lintFailed(run: LintRun): boolean {
  return run.kind !== 'done' || run.problems.length > 0
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** Tabla del formateador stylish (columnas alineadas como text-table) */
function stylishRows(problems: LintProblem[]): string[] {
  const rows = problems.map((p) => [String(p.line), String(p.column), 'error', p.message, p.rule])
  const width = (i: number) => Math.max(...rows.map((r) => r[i]!.length))
  const [wl, wc, ws, wm] = [width(0), width(1), width(2), width(3)]
  return rows.map(
    ([l, c, s, m, r]) =>
      `  ${l!.padStart(wl)}:${c!.padEnd(wc)}  ${s!.padEnd(ws)}  ${m!.padEnd(wm)}  ${r}`,
  )
}

/** Líneas que escribe ESLint en la terminal. `root` es la carpeta del proyecto (~/mi-web) */
export function formatEslint(run: LintRun, root: string): string[] {
  if (run.kind === 'no-eslint') {
    return ['ESLint no está instalado en este proyecto. Instálalo con npm install -D eslint.']
  }
  const oops = ['', 'Oops! Something went wrong! :(', '', `ESLint: ${ESLINT_VERSION}`, '']
  if (run.kind === 'no-config') {
    return [
      ...oops,
      "ESLint couldn't find an eslint.config.* file.",
      '',
      'From ESLint v9.0.0, the default configuration file is now eslint.config.*.',
      'If you are using a .eslintrc.* file, please follow the migration guide',
      'to update your configuration file to the new format:',
      '',
      'https://eslint.org/docs/latest/use/configure/migration-guide',
      '',
      'If you still have problems after following the migration guide, please stop by',
      'https://eslint.org/chat/help to chat with the team.',
      '',
    ]
  }
  if (run.kind === 'missing-package') {
    return [
      ...oops,
      `Error [ERR_MODULE_NOT_FOUND]: Cannot find package '${run.pkg}' imported from ${root}/${run.config}`,
      '    at Object.getPackageJSONURL (node:internal/modules/package_json_reader:268:9)',
      '    at packageResolve (node:internal/modules/esm/resolve:768:81)',
      '    at moduleResolve (node:internal/modules/esm/resolve:854:18)',
      '    …',
    ]
  }
  if (run.problems.length === 0) return []
  const lines: string[] = []
  for (const path of [...new Set(run.problems.map((p) => p.path))]) {
    lines.push('', `${root}/${path}`, ...stylishRows(run.problems.filter((p) => p.path === path)))
  }
  const n = run.problems.length
  lines.push('', `✖ ${plural(n, 'problem')} (${plural(n, 'error')}, 0 warnings)`, '')
  return lines
}
