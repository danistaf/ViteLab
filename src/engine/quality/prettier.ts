/**
 * Prettier simulado (fase 13). Salidas de Prettier 3.10.2 capturadas el 7 dic 2026 en el
 * proyecto del final de la lección 45 (lessons/phase-13.real.json).
 *
 * Prettier no se ejecuta en el navegador de la app. Para los archivos del curso, el resultado
 * sale de una base de conocimiento generada con Prettier 3.10.2 real
 * (content/prettierKnowledge.ts): es exacto. Si el alumno escribe algo que no está en la base,
 * se aplican unas reglas sencillas (espacios al final, líneas en blanco de más, comillas, punto
 * y coma…) y el resultado se marca como aproximado.
 */
import { PRETTIER_CHANGED, PRETTIER_UNCHANGED } from '../../content/prettierKnowledge'
import { matchesIgnoreFile } from '../terminal/git'
import type { ProjectSnapshot } from '../types'
import { readText } from '../vfs/vfs'
import { maskJs } from './jsScan'

export const PRETTIER_VERSION = '3.10.2'

export interface PrettierOptions {
  semi: boolean
  singleQuote: boolean
  printWidth: number
  tabWidth: number
  trailingComma: 'all' | 'es5' | 'none'
}

export const PRETTIER_DEFAULTS: PrettierOptions = {
  semi: true,
  singleQuote: false,
  printWidth: 80,
  tabWidth: 2,
  trailingComma: 'all',
}

export const PRETTIER_CONFIG_FILES = ['.prettierrc', '.prettierrc.json']

/** Opciones del proyecto: .prettierrc (JSON) o la clave "prettier" de package.json */
export function prettierOptions(vfs: ProjectSnapshot): {
  options: PrettierOptions
  source: string | null
  error?: string
} {
  for (const path of PRETTIER_CONFIG_FILES) {
    const text = readText(vfs, path)
    if (text === undefined) continue
    try {
      const parsed = JSON.parse(text) as Partial<PrettierOptions>
      return { options: { ...PRETTIER_DEFAULTS, ...parsed }, source: path }
    } catch (e) {
      return { options: PRETTIER_DEFAULTS, source: path, error: (e as Error).message }
    }
  }
  try {
    const pkg = JSON.parse(readText(vfs, 'package.json') ?? '{}') as {
      prettier?: Partial<PrettierOptions>
    }
    if (pkg.prettier && typeof pkg.prettier === 'object') {
      return { options: { ...PRETTIER_DEFAULTS, ...pkg.prettier }, source: 'package.json' }
    }
  } catch {
    // package.json roto: Prettier usaría los valores por defecto
  }
  return { options: PRETTIER_DEFAULTS, source: null }
}

/** Clave de las opciones que cambian algo respecto a las de serie (para la base de conocimiento) */
export function optionsKey(o: PrettierOptions): string {
  const diff = (Object.keys(PRETTIER_DEFAULTS) as (keyof PrettierOptions)[])
    .filter((k) => o[k] !== PRETTIER_DEFAULTS[k])
    .sort()
    .map((k) => `${k}=${String(o[k])}`)
  return diff.join(',') || 'default'
}

type Parser = 'babel' | 'json' | 'css' | 'scss' | 'html' | 'yaml' | 'markdown'

/** Analizador que usa Prettier para cada archivo, o null si no sabe formatearlo */
export function parserFor(path: string): Parser | null {
  const name = path.split('/').pop() ?? ''
  if (name === '.prettierrc') return 'json'
  const ext = name.includes('.') ? name.slice(name.lastIndexOf('.') + 1).toLowerCase() : ''
  if (['js', 'mjs', 'cjs', 'jsx'].includes(ext)) return 'babel'
  if (ext === 'json') return 'json'
  if (ext === 'css') return 'css'
  if (ext === 'scss') return 'scss'
  if (ext === 'html') return 'html'
  if (ext === 'yml' || ext === 'yaml') return 'yaml'
  if (ext === 'md') return 'markdown'
  return null
}

/** Archivos que procesaría `prettier <destinos>`: los que sabe formatear y no están ignorados */
export function prettierTargets(vfs: ProjectSnapshot, targets: string[] = ['.']): string[] {
  const gitignore = readText(vfs, '.gitignore') ?? ''
  const prettierignore = readText(vfs, '.prettierignore') ?? ''
  const wanted = targets.map((t) => t.replace(/^\.\//, '').replace(/\/+$/, ''))
  return Object.keys(vfs)
    .filter((p) => vfs[p]?.kind === 'text' && parserFor(p) !== null)
    .filter((p) => !p.startsWith('.git/') && !p.split('/').includes('node_modules'))
    .filter((p) => !matchesIgnoreFile(gitignore, p) && !matchesIgnoreFile(prettierignore, p))
    .filter((p) => wanted.some((t) => t === '.' || t === '' || p === t || p.startsWith(`${t}/`)))
    .sort()
}

export interface FormatResult {
  output: string
  /** false: el resultado sale de las reglas aproximadas, no de Prettier real */
  exact: boolean
}

/** FNV-1a de 32 bits: la misma huella calcula el generador de la base de conocimiento */
export function textHash(text: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193)
  return (h >>> 0).toString(16).padStart(8, '0')
}

const kbKey = (key: string, parser: Parser, input: string) =>
  `${key}|${parser}|${textHash(input)}|${input.length}`

let changedIndex: Map<string, string> | null = null
let unchangedIndex: Set<string> | null = null

function knowledge() {
  if (!changedIndex || !unchangedIndex) {
    changedIndex = new Map(
      PRETTIER_CHANGED.map((e) => [kbKey(e.options, e.parser as Parser, e.input), e.output]),
    )
    unchangedIndex = new Set(PRETTIER_UNCHANGED)
  }
  return { changed: changedIndex, unchanged: unchangedIndex }
}

/** Huella de un texto ya formateado (lo que guarda PRETTIER_UNCHANGED) */
export function unchangedKey(options: string, parser: string, input: string): string {
  return kbKey(options, parser as Parser, input)
}

/** Formatea un archivo como lo haría Prettier con estas opciones */
export function formatFile(path: string, input: string, options: PrettierOptions): FormatResult {
  const parser = parserFor(path)
  if (!parser) return { output: input, exact: true }
  const key = kbKey(optionsKey(options), parser, input)
  const kb = knowledge()
  const known = kb.changed.get(key)
  if (known !== undefined) return { output: known, exact: true }
  if (kb.unchanged.has(key)) return { output: input, exact: true }
  return { output: approximateFormat(parser, input, options), exact: false }
}

/** Cambia las comillas de una cadena simple si no contiene la otra comilla */
function requote(line: string, single: boolean): string {
  const from = single ? '"' : "'"
  const to = single ? "'" : '"'
  const re = single ? /"([^"'\\\n]*)"/g : /'([^"'\\\n]*)'/g
  return line.includes(from) ? line.replace(re, `${to}$1${to}`) : line
}

/**
 * Cambia las comillas de las cadenas de JavaScript ('…' ↔ "…") cuando no contienen la otra
 * comilla ni escapes. Las plantillas `…` y los comentarios no se tocan.
 */
function requoteJs(src: string, single: boolean): string {
  const from = single ? '"' : "'"
  const to = single ? "'" : '"'
  let out = ''
  let i = 0
  while (i < src.length) {
    const c = src[i]!
    const next = src[i + 1]
    if (c === '/' && (next === '/' || next === '*')) {
      const end = next === '/' ? src.indexOf('\n', i) : src.indexOf('*/', i + 2)
      const stop = end === -1 ? src.length : next === '/' ? end : end + 2
      out += src.slice(i, stop)
      i = stop
    } else if (c === '`') {
      // Plantilla completa, con sus ${…} (se copia tal cual)
      let j = i + 1
      let depth = 0
      while (j < src.length && !(src[j] === '`' && depth === 0)) {
        if (src[j] === '\\') j++
        else if (src[j] === '$' && src[j + 1] === '{') depth++
        else if (src[j] === '}' && depth > 0) depth--
        j++
      }
      out += src.slice(i, j + 1)
      i = j + 1
    } else if (c === '"' || c === "'") {
      let j = i + 1
      while (j < src.length && src[j] !== c && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1
      const body = src.slice(i + 1, j)
      out +=
        c === from && !body.includes(to) && !body.includes('\\')
          ? `${to}${body}${to}`
          : src.slice(i, j + 1)
      i = j + 1
    } else {
      out += c
      i++
    }
  }
  return out
}

/** Reglas sencillas para lo que no está en la base de conocimiento */
export function approximateFormat(parser: Parser, input: string, o: PrettierOptions): string {
  let lines = input
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.replace(/[ \t]+$/, ''))
  if (parser === 'babel') {
    const code = requoteJs(lines.join('\n'), o.singleQuote)
    // El punto y coma final se quita solo si es código (no dentro de un texto o un comentario)
    const masked = maskJs(code).split('\n')
    lines = code.split('\n').map((l, i) => {
      const m = masked[i] ?? ''
      return !o.semi && /;\s*$/.test(m) && l.endsWith(';') ? l.slice(0, -1) : l
    })
  }
  if (parser === 'css' || parser === 'scss') {
    lines = lines.map((l) => {
      let next = requote(l, o.singleQuote)
      next = next.replace(/(\S)\{$/, '$1 {')
      next = next.replace(/^(\s*[a-z-]+):(?=\S)(?!.*\{\s*$)/, '$1: ')
      return next
    })
  }
  const text = lines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\n+/, '')
    .replace(/\n*$/, '\n')
  return text === '\n' ? '' : text
}

export interface PrettierFileResult {
  path: string
  changed: boolean
  exact: boolean
  output: string
}

export interface PrettierRun {
  files: PrettierFileResult[]
  /** Destinos que no encuentran ningún archivo */
  missing: string[]
  configError?: string
}

export function runPrettier(vfs: ProjectSnapshot, targets: string[] = ['.']): PrettierRun {
  const { options, error } = prettierOptions(vfs)
  const missing = targets.filter((t) => prettierTargets(vfs, [t]).length === 0)
  const files = prettierTargets(vfs, targets).map((path) => {
    const input = readText(vfs, path) ?? ''
    const r = formatFile(path, input, options)
    return { path, changed: r.output !== input, exact: r.exact, output: r.output }
  })
  return { files, missing, configError: error }
}

/** Líneas de `prettier --check` */
export function formatCheck(run: PrettierRun): string[] {
  const bad = run.files.filter((f) => f.changed)
  const lines = ['Checking formatting...', ...bad.map((f) => `[warn] ${f.path}`)]
  for (const t of run.missing)
    lines.push(`[error] No files matching the pattern were found: "${t}".`)
  if (bad.length === 1) {
    lines.push(
      '[warn] Code style issues found in the above file. Run Prettier with --write to fix.',
    )
  } else if (bad.length > 1) {
    lines.push(
      `[warn] Code style issues found in ${bad.length} files. Run Prettier with --write to fix.`,
    )
  } else if (run.missing.length === 0) {
    lines.push('All matched files use Prettier code style!')
  }
  return lines
}

/** Milisegundos simulados de cada archivo en `prettier --write` (los reales varían en cada ejecución) */
export function fakeMs(path: string, content: string): number {
  return (
    1 + ((textHash(path).charCodeAt(0) + content.length) % 7) + Math.floor(content.length / 400)
  )
}

/** Líneas de `prettier --write` */
export function formatWrite(run: PrettierRun): string[] {
  return [
    ...run.files.map(
      (f) => `${f.path} ${fakeMs(f.path, f.output)}ms${f.changed ? '' : ' (unchanged)'}`,
    ),
    ...run.missing.map((t) => `[error] No files matching the pattern were found: "${t}".`),
  ]
}

/** Aplica el resultado de --write al proyecto */
export function applyWrite(vfs: ProjectSnapshot, run: PrettierRun): ProjectSnapshot {
  const next = { ...vfs }
  for (const f of run.files) if (f.changed) next[f.path] = { kind: 'text', content: f.output }
  return next
}
