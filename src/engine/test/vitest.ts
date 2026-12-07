/**
 * `vitest run` simulado. No ejecuta el código del alumno: entiende un conjunto cerrado de
 * pruebas (describe / it / test con expect(función(literales)).matcher(literal)) sobre las
 * funciones de src/js/utilidades.js tal como las escribe el curso, y las calcula aquí con el
 * mismo código. El formato de la salida es el de Vitest 5.1.2, capturado el 6 dic 2026
 * (src/lessons/phase-09.real.json). Los tiempos son los de esa captura.
 */
import { UTILIDADES_JS } from '../../content/courseJs'
import { applyAlias, configAliases } from '../config/viteConfig'
import { jsFingerprint } from '../js/bundle'
import type { ProjectSnapshot } from '../types'
import { dirname, isFile, normalizePath, readText } from '../vfs/vfs'

export const VITEST_VERSION = '5.1.2'

/** Patrones por defecto de Vitest (salida real de «No test files found») */
export const VITEST_INCLUDE = '**/*.{test,spec}.?(c|m)[jt]s?(x)'
export const VITEST_EXCLUDE = '**/node_modules/**, **/.git/**'

export type Matcher = 'toBe' | 'toEqual' | 'toMatch' | 'toContain'
export const MATCHERS: Matcher[] = ['toBe', 'toEqual', 'toMatch', 'toContain']

type Value = string | number | RegExp

/** Funciones del curso, con el mismo código que src/js/utilidades.js */
export function courseFunctions(now = new Date()): Record<string, (...a: Value[]) => Value> {
  return {
    saludar: (nombre) => `Hola, ${String(nombre)}`,
    anioActual: () => now.getFullYear(),
    formatearPrecio: (euros) =>
      new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(Number(euros)),
  }
}

export interface VitestAssertion {
  line: number
  /** Columna (desde 1) del nombre del matcher, donde Vitest pone el ^ */
  column: number
  call: string
  matcher: Matcher
  actual: Value
  expected: Value
  pass: boolean
}

export interface VitestCase {
  /** Nombres de los describe que lo contienen, de fuera hacia dentro */
  suites: string[]
  name: string
  pass: boolean
  /** Primera comprobación que falla (Vitest se para en ella) */
  failure?: VitestAssertion
  assertions: VitestAssertion[]
}

export interface VitestFile {
  path: string
  cases: VitestCase[]
}

export interface VitestRun {
  /** No hay archivos de prueba */
  empty: boolean
  files: VitestFile[]
  /** Lo que la simulación no entiende (se muestra en lugar de ejecutar) */
  unsupported: string[]
  passed: number
  failed: number
}

const isTestFile = (p: string) =>
  /(^|\/)[^/]+\.(test|spec)\.(c|m)?[jt]sx?$/.test(p) &&
  !p.startsWith('node_modules/') &&
  !p.includes('/node_modules/') &&
  !p.startsWith('.git/')

export function testFiles(vfs: ProjectSnapshot): string[] {
  return Object.keys(vfs)
    .filter((p) => isFile(vfs, p) && isTestFile(p))
    .sort()
}

/** Un literal de JavaScript sencillo: texto entre comillas, número o expresión regular */
export function parseLiteral(src: string): Value | undefined {
  const s = src.trim()
  const str = /^(["'`])((?:\\.|(?!\1).)*)\1$/s.exec(s)
  if (str) {
    if (str[1] === '`' && str[2]!.includes('${')) return undefined
    return str[2]!.replace(/\\(u\{?[0-9a-fA-F]+\}?|.)/g, (_, e: string) => {
      if (e.startsWith('u')) return String.fromCodePoint(parseInt(e.replace(/[u{}]/g, ''), 16))
      return { n: '\n', t: '\t' }[e] ?? e
    })
  }
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s)
  const re = /^\/((?:\\.|[^/\\])+)\/([gimsuy]*)$/.exec(s)
  if (re) {
    try {
      return new RegExp(re[1]!, re[2])
    } catch {
      return undefined
    }
  }
  return undefined
}

/** Argumentos separados por comas (sin comas dentro de los literales) */
function splitArgs(src: string): string[] {
  const out: string[] = []
  let depth = 0
  let quote: string | null = null
  let cur = ''
  for (let i = 0; i < src.length; i++) {
    const c = src[i]!
    if (quote) {
      cur += c
      if (c === '\\') cur += src[++i] ?? ''
      else if (c === quote) quote = null
      continue
    }
    if (c === '"' || c === "'" || c === '`') quote = c
    if (c === '(' || c === '[' || c === '{') depth++
    if (c === ')' || c === ']' || c === '}') depth--
    if (c === ',' && depth === 0) {
      out.push(cur)
      cur = ''
    } else cur += c
  }
  if (cur.trim()) out.push(cur)
  return out
}

/** Índice del cierre que corresponde a la apertura en `open` */
function matching(text: string, open: number): number {
  const pairs: Record<string, string> = { '(': ')', '{': '}', '[': ']' }
  const stack: string[] = []
  let quote: string | null = null
  for (let i = open; i < text.length; i++) {
    const c = text[i]!
    if (quote) {
      if (c === '\\') i++
      else if (c === quote) quote = null
      continue
    }
    if (c === '"' || c === "'" || c === '`') quote = c
    else if (pairs[c]) stack.push(pairs[c])
    else if (c === stack[stack.length - 1]) {
      stack.pop()
      if (stack.length === 0) return i
    }
  }
  return -1
}

const lineOf = (text: string, index: number) => text.slice(0, index).split('\n').length
const columnOf = (text: string, index: number) => index - text.lastIndexOf('\n', index - 1)

/** Lo que importa el archivo de prueba de módulos del proyecto: nombre → módulo */
function importedFunctions(vfs: ProjectSnapshot, path: string, code: string): Map<string, string> {
  const names = new Map<string, string>()
  const aliases = configAliases(vfs)
  for (const m of code.matchAll(/\bimport\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/g)) {
    const spec = m[2]!
    if (spec === 'vitest') continue
    const target =
      applyAlias(spec, aliases) ??
      (spec.startsWith('.') ? normalizePath(`${dirname(path)}/${spec}`) : null)
    if (!target) continue
    for (const n of m[1]!.split(',')) {
      const name = n
        .trim()
        .split(/\s+as\s+/)
        .pop()!
      if (name) names.set(name, target)
    }
  }
  return names
}

/** Ejecuta (simulado) las pruebas del proyecto */
export function runVitest(vfs: ProjectSnapshot, now = new Date()): VitestRun {
  const run: VitestRun = { empty: false, files: [], unsupported: [], passed: 0, failed: 0 }
  const paths = testFiles(vfs)
  if (paths.length === 0) return { ...run, empty: true }
  const fns = courseFunctions(now)
  const courseUtils = jsFingerprint(UTILIDADES_JS)

  for (const path of paths) {
    const code = readText(vfs, path) ?? ''
    const imported = importedFunctions(vfs, path, code)
    const file: VitestFile = { path, cases: [] }
    // Bloques describe e it/test, con su rango en el texto
    const blocks: { kind: 'suite' | 'case'; name: string; start: number; end: number }[] = []
    for (const m of code.matchAll(
      /\b(describe|it|test)\(\s*(["'`])((?:\\.|(?!\2).)*)\2\s*,\s*(?:async\s*)?\(\s*\)\s*=>\s*\{/g,
    )) {
      const open = m.index + m[0].length - 1
      const end = matching(code, open)
      blocks.push({
        kind: m[1] === 'describe' ? 'suite' : 'case',
        name: m[3]!,
        start: open,
        end: end === -1 ? code.length : end,
      })
    }
    for (const c of blocks.filter((b) => b.kind === 'case')) {
      const suites = blocks
        .filter((b) => b.kind === 'suite' && b.start < c.start && b.end > c.end)
        .map((b) => b.name)
      const body = code.slice(c.start, c.end)
      const tcase: VitestCase = { suites, name: c.name, pass: true, assertions: [] }
      for (const e of body.matchAll(/\bexpect\(/g)) {
        const abs = c.start + e.index
        const close = matching(code, abs + 'expect'.length)
        const rest = /^\s*\.\s*(not\s*\.\s*)?(\w+)\s*\(/.exec(code.slice(close + 1))
        if (close === -1 || !rest) continue
        const call = code.slice(abs, close + 1)
        const matcherAt = close + 1 + rest[0].indexOf(rest[2]!)
        const argOpen = close + rest[0].length
        const argClose = matching(code, argOpen)
        const line = lineOf(code, abs)
        const where = `${path}:${line}`
        if (rest[1]) {
          run.unsupported.push(
            `${where}: la simulación no entiende .not (usa un matcher sin .not).`,
          )
          continue
        }
        const matcher = rest[2] as Matcher
        if (!MATCHERS.includes(matcher)) {
          run.unsupported.push(
            `${where}: la simulación solo entiende ${MATCHERS.join(', ')} (no ${rest[2]}).`,
          )
          continue
        }
        const expected = parseLiteral(code.slice(argOpen + 1, argClose))
        const inner = /^expect\(\s*([\w$]+)\s*\(([\s\S]*)\)\s*\)$/.exec(call)
        const fnName = inner?.[1]
        const args = inner ? splitArgs(inner[2]!).map(parseLiteral) : []
        if (expected === undefined || !fnName || args.some((a) => a === undefined)) {
          run.unsupported.push(
            `${where}: la simulación solo entiende expect(función(valores)).${matcher}(valor), con textos, números o expresiones regulares.`,
          )
          continue
        }
        const module = imported.get(fnName)
        const fn = fns[fnName]
        if (!module || !fn) {
          run.unsupported.push(
            `${where}: ${fnName} no es una de las funciones del curso que importa la prueba (${Object.keys(fns).join(', ')}).`,
          )
          continue
        }
        if (jsFingerprint(readText(vfs, module) ?? '') !== courseUtils) {
          run.unsupported.push(
            `${module} no es el del curso: la simulación solo ejecuta las funciones tal como las escribe la lección 20.`,
          )
          continue
        }
        const actual = fn(...(args as Value[]))
        const assertion: VitestAssertion = {
          line,
          column: columnOf(code, matcherAt),
          call,
          matcher,
          actual,
          expected,
          pass: check(matcher, actual, expected),
        }
        tcase.assertions.push(assertion)
        if (!assertion.pass && tcase.pass) {
          tcase.pass = false
          tcase.failure = assertion
        }
      }
      file.cases.push(tcase)
    }
    run.files.push(file)
  }
  for (const f of run.files)
    for (const c of f.cases) {
      if (c.pass) run.passed++
      else run.failed++
    }
  run.unsupported = [...new Set(run.unsupported)]
  return run
}

export function check(matcher: Matcher, actual: Value, expected: Value): boolean {
  switch (matcher) {
    case 'toBe':
    case 'toEqual':
      return Object.is(actual, expected)
    case 'toMatch':
      return (
        typeof actual === 'string' &&
        (expected instanceof RegExp ? expected.test(actual) : actual.includes(String(expected)))
      )
    case 'toContain':
      return typeof actual === 'string' && actual.includes(String(expected))
  }
}

const show = (v: Value) => (typeof v === 'string' ? `'${v}'` : String(v))
const quoted = (v: Value) => (typeof v === 'string' ? JSON.stringify(v) : String(v))

/** Mensaje de la comprobación que falla, como lo escribe Vitest 5.1.2 */
export function failureMessage(a: VitestAssertion): string[] {
  const { matcher, actual, expected } = a
  if (matcher === 'toMatch') {
    return [
      `AssertionError: expected ${show(actual)} to match ${show(expected)}`,
      '',
      '- Expected:',
      String(expected instanceof RegExp ? expected : JSON.stringify(expected)),
      '',
      '+ Received:',
      quoted(actual),
    ]
  }
  if (matcher === 'toContain') {
    return [
      `AssertionError: expected ${show(actual)} to contain ${show(expected)}`,
      '',
      `Expected: ${quoted(expected)}`,
      `Received: ${quoted(actual)}`,
    ]
  }
  const verb = matcher === 'toBe' ? 'to be' : 'to deeply equal'
  const head = `AssertionError: expected ${show(actual)} ${verb} ${show(expected)}${matcher === 'toBe' ? ' // Object.is equality' : ''}`
  if (typeof actual === 'string' && typeof expected === 'string') {
    return [head, '', `Expected: ${quoted(expected)}`, `Received: ${quoted(actual)}`]
  }
  return [head, '', '- Expected', '+ Received', '', `- ${quoted(expected)}`, `+ ${quoted(actual)}`]
}

/** Las líneas del archivo alrededor del fallo, con el ^ bajo el matcher */
export function codeFrame(code: string, line: number, column: number): string[] {
  const lines = code.replace(/\n$/, '').split('\n')
  const out: string[] = []
  const gutter = (n: number | '') => `${String(n).padStart(7)}|`
  for (let n = Math.max(1, line - 2); n <= Math.min(lines.length, line + 2); n++) {
    const text = lines[n - 1]!
    out.push(text ? `${gutter(n)} ${text}` : gutter(n))
    if (n === line) out.push(`${gutter('')} ${' '.repeat(column - 1)}^`)
  }
  return out
}

const RULE = '⎯'
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`

export interface VitestLine {
  text: string
  tone?: 'normal' | 'muted' | 'success' | 'error' | 'warning'
}

/**
 * Salida de `vitest run` en la terminal. Los tiempos son los de la captura real.
 * El bloque «Failed Tests» va a stderr y la terminal lo muestra antes del resumen.
 */
export function formatVitest(
  vfs: ProjectSnapshot,
  run: VitestRun,
  root: string,
  now = new Date(),
): VitestLine[] {
  const L = (text: string, tone?: VitestLine['tone']): VitestLine => ({ text, tone })
  const head = [L(''), L(` RUN  v${VITEST_VERSION} ${root}`, 'muted'), L('')]
  if (run.empty) {
    return [
      ...head,
      L(''),
      L('No test files found, exiting with code 1', 'error'),
      L(''),
      L(`include: ${VITEST_INCLUDE}`, 'muted'),
      L(`exclude:  ${VITEST_EXCLUDE}`, 'muted'),
    ]
  }
  if (run.unsupported.length > 0) {
    return [
      ...head,
      L('(Simulación) Estas pruebas no se pueden simular:', 'warning'),
      ...run.unsupported.map((u) => L(`  · ${u}`, 'warning')),
    ]
  }
  const lines: VitestLine[] = [...head]
  const failedFiles = run.files.filter((f) => f.cases.some((c) => !c.pass))
  for (const f of failedFiles) {
    const failed = f.cases.filter((c) => !c.pass).length
    lines.push(
      L(` ❯ ${f.path} (${plural(f.cases.length, 'test')} | ${failed} failed) 28ms`, 'error'),
    )
    const suites = [...new Set(f.cases.map((c) => c.suites.join(' > ')))]
    for (const s of suites) {
      const cases = f.cases.filter((c) => c.suites.join(' > ') === s)
      const indent = s ? '     ' : '   '
      if (s) lines.push(L(`   ❯ ${s} (${cases.length})`, 'error'))
      for (const c of cases.filter((x) => !x.pass))
        lines.push(L(`${indent}× ${c.name} 24ms`, 'error'))
    }
  }
  const failures = run.files.flatMap((f) =>
    f.cases.filter((c) => !c.pass).map((c) => ({ file: f.path, c })),
  )
  if (failures.length > 0) {
    lines.push(L(''))
    const title = ` Failed Tests ${failures.length} `
    lines.push(L(`${RULE.repeat(7)}${title}${RULE.repeat(7)}`, 'error'))
    lines.push(L(''))
    failures.forEach(({ file, c }, i) => {
      const a = c.failure!
      lines.push(L(` FAIL  ${[file, ...c.suites, c.name].join(' > ')}`, 'error'))
      for (const m of failureMessage(a))
        lines.push(L(m, m.startsWith('AssertionError') ? 'error' : 'normal'))
      lines.push(L(''))
      lines.push(L(` ❯ ${file}:${a.line}:${a.column}`, 'muted'))
      for (const f of codeFrame(readText(vfs, file) ?? '', a.line, a.column))
        lines.push(L(f, 'muted'))
      lines.push(L(''))
      const tag = `[${i + 1}/${failures.length}]`
      lines.push(L(`${RULE.repeat(30 - tag.length - 1)}${tag}${RULE}`, 'error'))
      lines.push(L(''))
    })
  } else {
    lines.push(L(''))
  }
  const files = run.files.length
  const time = now.toTimeString().slice(0, 8)
  const ok = run.failed === 0
  lines.push(
    L(
      ok
        ? ` Test Files  ${files} passed (${files})`
        : ` Test Files  ${failedFiles.length} failed${files > failedFiles.length ? ` | ${files - failedFiles.length} passed` : ''} (${files})`,
      ok ? 'success' : 'error',
    ),
    L(
      `      Tests  ${[run.failed ? `${run.failed} failed` : '', run.passed ? `${run.passed} passed` : ''].filter(Boolean).join(' | ')} (${run.passed + run.failed})`,
      ok ? 'success' : 'error',
    ),
    L(`   Start at  ${time}`, 'muted'),
    L(
      ok
        ? '   Duration  363ms (transform 42%, tests 25%, import 23%, worker 10%)'
        : '   Duration  384ms (transform 44%, tests 27%, import 20%, worker 9%)',
      'muted',
    ),
    L(''),
  )
  return lines
}
