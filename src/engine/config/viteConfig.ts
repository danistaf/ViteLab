/**
 * Lectura de vite.config.js sin ejecutarlo. Se entiende un conjunto cerrado de opciones
 * (las que enseña el curso): base, server.port, preview.port, resolve.alias, server.proxy y
 * define con función ({ command, mode }) con expresiones sencillas del tipo
 * `command === 'build' ? '/mi-web/' : '/'`.
 */
import type { ProjectSnapshot } from '../types'
import { normalizePath, readText } from '../vfs/vfs'

export type ViteCommand = 'serve' | 'build'

export interface ConfigEnv {
  command: ViteCommand
  mode: string
}

export const DEFAULT_DEV_PORT = 5173
export const DEFAULT_PREVIEW_PORT = 4173

export function configText(vfs: ProjectSnapshot): string {
  return readText(vfs, 'vite.config.js') ?? readText(vfs, 'vite.config.ts') ?? ''
}

/** Sin comentarios de línea (para no leer opciones comentadas) */
function code(vfs: ProjectSnapshot): string {
  return configText(vfs).replace(/(^|[^:'"`])\/\/.*$/gm, '$1')
}

/** Texto del objeto que sigue a `nombre:` ({ … }), o null */
function objectAfter(text: string, name: string): string | null {
  const m = new RegExp(`\\b${name}\\s*:\\s*\\{`).exec(text)
  if (!m) return null
  let depth = 0
  for (let i = m.index + m[0].length - 1; i < text.length; i++) {
    if (text[i] === '{') depth++
    else if (text[i] === '}' && --depth === 0) return text.slice(m.index + m[0].length, i)
  }
  return null
}

const STRING = /^(["'`])([^"'`]*)\1$/

/** Evalúa un literal o un ternario con command o mode. undefined si no se entiende */
export function evalConfigValue(expr: string, env: ConfigEnv): string | undefined {
  const e = expr
    .trim()
    .replace(/^\((.*)\)$/s, '$1')
    .trim()
  const literal = STRING.exec(e)
  if (literal) return literal[2]
  const ternary =
    /^(command|mode)\s*(===|!==|==|!=)\s*(["'`])([^"'`]*)\3\s*\?\s*([\s\S]+?)\s*:\s*([\s\S]+)$/.exec(
      e,
    )
  if (!ternary) return undefined
  const [, variable, op, , value, yes, no] = ternary
  const equal = env[variable as 'command' | 'mode'] === value
  return evalConfigValue((op!.startsWith('!') ? !equal : equal) ? yes! : no!, env)
}

/** Expresión de una opción de primer nivel o anidada (hasta la coma o el final de línea) */
function optionExpr(text: string, name: string): string | null {
  const m = new RegExp(`\\b${name}\\s*:\\s*([^,\\n}]+)`).exec(text)
  return m ? m[1]!.trim() : null
}

/** La opción base para este comando y modo, normalizada con barras ("/" por defecto) */
export function configBaseFor(vfs: ProjectSnapshot, env: ConfigEnv): string {
  const expr = optionExpr(code(vfs), 'base')
  const value = expr === null ? '/' : (evalConfigValue(expr, env) ?? '/')
  return normalizeBaseValue(value)
}

export function normalizeBaseValue(base: string): string {
  let b = base.trim() || '/'
  if (b === './' || b === '.' || b === '') return './'
  if (!b.startsWith('/')) b = `/${b}`
  if (!b.endsWith('/')) b = `${b}/`
  return b
}

/** ¿vite.config exporta una función ({ command, mode }) => …? */
export function configIsFunction(vfs: ProjectSnapshot): boolean {
  return /defineConfig\s*\(\s*(async\s*)?\(\s*\{[^}]*\}\s*\)\s*=>/.test(code(vfs))
}

function portIn(section: string | null): number | null {
  if (!section) return null
  const m = /\bport\s*:\s*(\d{2,5})\b/.exec(section)
  return m ? Number(m[1]) : null
}

export function serverPort(vfs: ProjectSnapshot): number {
  return portIn(objectAfter(code(vfs), 'server')) ?? DEFAULT_DEV_PORT
}

/** preview.port; si no está, Vite usa 4173 (no hereda server.port) */
export function previewPort(vfs: ProjectSnapshot): number {
  return portIn(objectAfter(code(vfs), 'preview')) ?? DEFAULT_PREVIEW_PORT
}

export interface Alias {
  find: string
  /** Carpeta del proyecto a la que apunta, sin barra final ('' es la raíz) */
  replacement: string
}

/** Ruta del proyecto a partir de la expresión de un alias, o null si no se entiende */
function aliasTarget(expr: string): string | null {
  const e = expr.trim()
  const parts = (s: string) =>
    [...s.matchAll(/(["'`])([^"'`]*)\1/g)].map((m) => m[2]!).filter((p) => p !== '')
  let path: string | null = null
  if (/^fileURLToPath\s*\(\s*new URL\s*\(/.test(e) && /import\.meta\.url/.test(e)) {
    path = parts(e)[0] ?? null
  } else if (
    /^(path\.)?(resolve|join)\s*\(/.test(e) &&
    /(__dirname|import\.meta\.dirname)/.test(e)
  ) {
    path = parts(e).join('/')
  } else {
    const lit = STRING.exec(e)
    if (lit) path = lit[2]!
  }
  if (path === null) return null
  return normalizePath(path.replace(/^\.\//, '').replace(/^\//, '')).replace(/\/$/, '')
}

/** Alias de resolve.alias (forma de objeto) que el curso entiende */
export function configAliases(vfs: ProjectSnapshot): Alias[] {
  const resolve = objectAfter(code(vfs), 'resolve')
  const alias = resolve && objectAfter(resolve, 'alias')
  if (!alias) return []
  const out: Alias[] = []
  for (const m of alias.matchAll(/(["'`])([^"'`]+)\1\s*:\s*([^\n]+?),?\s*$/gm)) {
    const target = aliasTarget(m[3]!.replace(/,\s*$/, ''))
    if (target !== null) out.push({ find: m[2]!, replacement: target })
  }
  return out
}

/** Aplica un alias a un import: '@/js/x.js' → 'src/js/x.js'. null si ninguno coincide */
export function applyAlias(spec: string, aliases: Alias[]): string | null {
  for (const a of aliases) {
    if (spec === a.find || spec.startsWith(`${a.find}/`)) {
      const rest = spec.slice(a.find.length).replace(/^\//, '')
      return normalizePath([a.replacement, rest].filter(Boolean).join('/'))
    }
  }
  return null
}

export interface ProxyRule {
  /** Prefijo de la ruta (/api) */
  prefix: string
  target: string
}

/** server.proxy con la forma { '/api': 'http://…' } o { '/api': { target: 'http://…' } } */
export function serverProxy(vfs: ProjectSnapshot): ProxyRule[] {
  const server = objectAfter(code(vfs), 'server')
  const proxy = server && objectAfter(server, 'proxy')
  if (!proxy) return []
  const rules: ProxyRule[] = []
  for (const m of proxy.matchAll(
    /(["'`])([^"'`]+)\1\s*:\s*(?:(["'`])([^"'`]+)\3|\{[^}]*\btarget\s*:\s*(["'`])([^"'`]+)\5[^}]*\})/g,
  )) {
    rules.push({ prefix: m[2]!, target: m[4] ?? m[6]! })
  }
  return rules
}

/** Opciones que el curso enseña en la lección 28 pero que la terminal no simula */
export function unsimulatedBuildOptions(vfs: ProjectSnapshot): string[] {
  const build = objectAfter(code(vfs), 'build')
  if (!build) return []
  const found: string[] = []
  const outDir = /\boutDir\s*:\s*(["'`])([^"'`]*)\1/.exec(build)?.[2]
  if (outDir !== undefined && outDir.replace(/^\.\//, '').replace(/\/$/, '') !== 'dist') {
    found.push('build.outDir')
  }
  if (/\bminify\s*:\s*false\b/.test(build)) found.push('build.minify')
  return found
}
