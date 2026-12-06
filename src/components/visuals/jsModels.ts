/**
 * Modelos de las visuales de la fase 7 (JavaScript). Funciones puras sobre el proyecto
 * del alumno y el build simulado, para poder probarlas sin interfaz.
 */
import { gzipSync, strToU8 } from 'fflate'
import { JS_BUILDS, L20_UNMINIFIED } from '../../content/jsBuilds'
import { MODULEPRELOAD_POLYFILL, viteEnv } from '../../engine/js/bundle'
import { buildModuleGraph, lazyModules } from '../../engine/simulator/graph'
import { simulateBuild } from '../../engine/simulator/build'
import { configBase } from '../../engine/terminal/terminal'
import type { ProjectSnapshot } from '../../engine/types'
import { basename, readText } from '../../engine/vfs/vfs'

export const bytesOf = (s: string) => strToU8(s).length
export const gzipOf = (s: string) => gzipSync(strToU8(s)).length

export interface ModuleInfo {
  path: string
  exports: string[]
  imports: { names: string[]; from: string; dynamic: boolean }[]
  lazy: boolean
}

/** Módulos JS que carga la página, con lo que exportan e importan */
export function projectModules(vfs: ProjectSnapshot): ModuleInfo[] {
  const graph = buildModuleGraph(vfs)
  const lazy = lazyModules(graph)
  return graph.order
    .filter((p) => graph.nodes[p]?.kind === 'js')
    .map((path) => {
      const code = readText(vfs, path) ?? ''
      const exports = [
        ...code.matchAll(
          /\bexport\s+(?:async\s+)?(?:function\s*\*?\s*([\w$]+)|(?:const|let|var|class)\s+([\w$]+))/g,
        ),
      ].map((m) => (m[1] ?? m[2])!)
      const imports = [
        ...[...code.matchAll(/\bimport\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/g)].map((m) => ({
          names: m[1]!
            .split(',')
            .map((n) => n.trim())
            .filter(Boolean),
          from: m[2]!,
          dynamic: false,
        })),
        ...[...code.matchAll(/\bimport\s*["']([^"']+)["']/g)].map((m) => ({
          names: [],
          from: m[1]!,
          dynamic: false,
        })),
        ...[...code.matchAll(/\bimport\(\s*["']([^"']+)["']\s*\)/g)].map((m) => ({
          names: [],
          from: m[1]!,
          dynamic: true,
        })),
      ]
      return { path, exports, imports, lazy: lazy.has(path) }
    })
}

export interface EnvRow {
  key: string
  dev: string
  build: string
}

/** import.meta.env y import.meta.url en dev y en el build, con la base del proyecto */
export function envRows(vfs: ProjectSnapshot): EnvRow[] {
  const base = configBase(vfs)
  const dev = viteEnv('development', base)
  const build = viteEnv('production', base)
  const rows = Object.keys(dev).map((k) => ({
    key: `import.meta.env.${k}`,
    dev: JSON.stringify(dev[k]),
    build: JSON.stringify(build[k]),
  }))
  rows.push({
    key: 'import.meta.url',
    dev: `"http://localhost:5173${base}src/js/main.js"`,
    build: `"…${base === './' ? '/' : base}assets/index-….js"`,
  })
  return rows
}

/** La palabra más larga del cuerpo de una función: sirve para reconocerla ya minificada */
function signature(code: string, name: string): string | null {
  const m = new RegExp(
    `function\\s+${name.replace('$', '\\$')}\\s*\\(([^)]*)\\)\\s*\\{([\\s\\S]*?)\\n\\}`,
  ).exec(code)
  if (!m) return null
  const params = new Set(m[1]!.split(',').map((p) => p.trim()))
  const words = (m[2]!.match(/[A-Za-zÀ-ÿ_$][\wÀ-ÿ$]{3,}/g) ?? []).filter(
    (w) => !params.has(w) && !['return', 'const', 'await', 'function'].includes(w),
  )
  return words.sort((a, b) => b.length - a.length)[0] ?? null
}

export interface ExportFate {
  module: string
  name: string
  kept: boolean
}

/** Qué funciones exportadas siguen en el JS de dist/ y cuáles quitó el tree shaking */
export function exportFates(vfs: ProjectSnapshot, output: string): ExportFate[] {
  const fates: ExportFate[] = []
  for (const m of projectModules(vfs)) {
    const code = readText(vfs, m.path) ?? ''
    for (const name of m.exports) {
      const sig = signature(code, name)
      fates.push({ module: m.path, name, kept: sig ? output.includes(sig) : output.includes(name) })
    }
  }
  return fates
}

export interface JsReport {
  ok: boolean
  error?: string
  approximate: boolean
  /** Bytes del JS de origen que carga la página */
  sourceBytes: number
  /** Contenido del fragmento de entrada sin minificar, si hay captura real */
  unminified: string | null
  chunks: { path: string; content: string; bytes: number; gzip: number; lazy: boolean }[]
  entry: string
  /** Parte del fragmento de entrada que sale de tu código (sin el polyfill de Vite) */
  ownCode: string
  polyfillBytes: number
  changes: string[]
  fates: ExportFate[]
}

/** Lo que hace `vite build` con el JS del proyecto */
export function jsReport(vfs: ProjectSnapshot): JsReport {
  const build = simulateBuild(vfs, { base: configBase(vfs) })
  const modules = projectModules(vfs)
  const sources = modules.map((m) => readText(vfs, m.path) ?? '')
  const sourceBytes = sources.reduce((n, s) => n + bytesOf(s), 0)
  const empty: JsReport = {
    ok: false,
    approximate: false,
    sourceBytes,
    unminified: null,
    chunks: [],
    entry: '',
    ownCode: '',
    polyfillBytes: 0,
    changes: [],
    fates: [],
  }
  if (!build.ok) return { ...empty, error: build.errors.join(' · ') }
  const chunks = build.jsChunks.map((c) => {
    const entry = build.dist[c.path]
    const content = entry?.kind === 'text' ? entry.content : ''
    return { path: c.path, content, bytes: bytesOf(content), gzip: gzipOf(content), lazy: c.lazy }
  })
  const entry = chunks.find((c) => !c.lazy)?.content ?? ''
  const polyfill = entry.slice(0, MODULEPRELOAD_POLYFILL.length - 1)
  const hasPolyfill = MODULEPRELOAD_POLYFILL.startsWith(polyfill) && polyfill.length > 0
  const ownCode = hasPolyfill ? entry.slice(polyfill.length).replace(/^[;,]/, '') : entry
  const all = chunks.map((c) => c.content).join('\n')
  const source = sources.join('\n')

  const fates = exportFates(vfs, all)
  const changes: string[] = []
  if (/\/\/|\/\*/.test(source)) changes.push('Quita los comentarios.')
  changes.push('Quita los espacios, sangrías y saltos de línea que no hacen falta.')
  const renamed = fates.filter((f) => f.kept && !all.includes(f.name)).map((f) => f.name)
  if (renamed.length > 0) {
    changes.push(`Acorta los nombres internos: ${renamed.join(', ')} pasan a ser una letra.`)
  }
  if (/import\.meta\.env\.MODE/.test(source) && all.includes('production')) {
    changes.push('Sustituye import.meta.env.MODE por "production" y une el texto del pie.')
  }
  if (/import\.meta\.env\.DEV/.test(source) && !/import\.meta\.env/.test(all)) {
    changes.push(
      'Elimina el bloque if (import.meta.env.DEV) { … }: en el build DEV vale false y nunca se ejecutaría.',
    )
  }
  const removed = fates.filter((f) => !f.kept).map((f) => f.name)
  if (removed.length > 0) {
    changes.push(
      `No incluye ${removed.join(', ')}: ninguna parte de la página la usa (tree shaking).`,
    )
  }
  if (/'[^'\n]*'/.test(source) && all.includes('`')) {
    changes.push('Escribe las cadenas con acentos graves (`), que el minificador prefiere.')
  }
  if (hasPolyfill) {
    changes.push(
      `Añade al principio el polyfill de modulepreload de Vite (${bytesOf(polyfill)} bytes).`,
    )
  }

  const capturedL20 = JS_BUILDS[1]!.chunks[0]!.content
  return {
    ok: true,
    approximate: build.jsApproximate,
    sourceBytes,
    unminified: entry === capturedL20 ? L20_UNMINIFIED : null,
    chunks,
    entry,
    ownCode,
    polyfillBytes: hasPolyfill ? bytesOf(polyfill) : 0,
    changes,
    fates,
  }
}

export interface LoadRow {
  name: string
  bytes: number
  when: 'open' | 'click'
}

/** Qué descarga el navegador de dist/ al abrir la página y al pulsar Contacto */
export function loadRows(vfs: ProjectSnapshot): { rows: LoadRow[]; approximate: boolean } {
  const build = simulateBuild(vfs, { base: configBase(vfs) })
  if (!build.ok) return { rows: [], approximate: false }
  const size = (p: string) => {
    const e = build.dist[p]
    return e?.kind === 'text' ? bytesOf(e.content) : e?.kind === 'image' ? e.bytes : 0
  }
  const rows: LoadRow[] = build.report
    .filter((r) => !build.jsChunks.some((c) => c.lazy && c.path === r.path))
    .map((r) => ({ name: basename(r.path), bytes: size(r.path), when: 'open' as const }))
  for (const c of build.jsChunks.filter((x) => x.lazy)) {
    rows.push({ name: basename(c.path), bytes: size(c.path), when: 'click' })
  }
  return { rows, approximate: build.jsApproximate }
}
