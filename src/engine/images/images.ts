/**
 * Imágenes en el build simulado: los plugins vite-imagetools y vite-plugin-image-optimizer.
 *
 * Vite por sí solo no optimiza imágenes: las copia con hash (o las incrusta si pesan menos
 * de 4 KiB). Los pesos de las imágenes del curso salen de mediciones reales con sharp
 * (src/content/imageData.ts). Para otras imágenes se estima y se marca como aproximado.
 */
import {
  DEFAULT_QUALITY,
  KNOWN_LOSSLESS,
  PORTADA,
  PORTADA_JPG75_WIDTHS,
  PORTADA_QUALITY,
  PORTADA_WEBP_WIDTHS,
} from '../../content/imageData'
import type { FileEntry, ImageFormat, ProjectSnapshot } from '../types'
import { isDir, readText } from '../vfs/vfs'

type ImageEntry = Extract<FileEntry, { kind: 'image' }>

export interface FormatOptions {
  quality?: number
  lossless?: boolean
}

export interface OptimizerOptions {
  /** Opciones por extensión: jpg, jpeg, png, webp, avif */
  formats: Partial<Record<'jpg' | 'jpeg' | 'png' | 'webp' | 'avif', FormatOptions>>
  includePublic: boolean
  logStats: boolean
}

export interface MissingPackage {
  pkg: string
  line: number
  column: number
  source: string
}

export interface ConfigPlugins {
  imagetools: boolean
  optimizer: OptimizerOptions | null
  /** Paquetes que vite.config importa y no están en node_modules */
  missing: MissingPackage[]
}

export const CONFIG_FILE = 'vite.config.js'

function configText(vfs: ProjectSnapshot): string {
  return readText(vfs, 'vite.config.js') ?? readText(vfs, 'vite.config.ts') ?? ''
}

/** Lee qué plugins de imágenes activa vite.config (simulación: busca las llamadas en el texto) */
export function configPlugins(vfs: ProjectSnapshot): ConfigPlugins {
  const config = configText(vfs)
  const missing: MissingPackage[] = []
  const imported = new Map<string, string>()
  const lines = config.split('\n')
  lines.forEach((source, i) => {
    const m = /^\s*import\s+(.+?)\s+from\s+["']([^"']+)["']/.exec(source)
    if (!m) return
    const pkg = m[2]!
    imported.set(pkg, m[1]!)
    if (pkg === 'vite' || pkg.startsWith('.') || pkg.startsWith('node:')) return
    const root = pkg.startsWith('@') ? pkg.split('/').slice(0, 2).join('/') : pkg.split('/')[0]!
    if (!isDir(vfs, `node_modules/${root}`)) {
      missing.push({ pkg: root, line: i + 1, column: source.indexOf(m[2]!) - 1, source })
    }
  })
  const uses = (pkg: string, fn: string) =>
    (imported.get(pkg) ?? '').includes(fn) &&
    new RegExp(`\\b${fn}\\s*\\(`).test(stripImports(config))

  let optimizer: OptimizerOptions | null = null
  if (uses('vite-plugin-image-optimizer', 'ViteImageOptimizer')) {
    const args = callArgs(config, 'ViteImageOptimizer')
    const formats: OptimizerOptions['formats'] = {}
    for (const key of ['jpg', 'jpeg', 'png', 'webp', 'avif'] as const) {
      const body = new RegExp(`\\b${key}\\s*:\\s*\\{([^}]*)\\}`).exec(args)?.[1]
      if (body === undefined) continue
      const quality = /\bquality\s*:\s*(\d+)/.exec(body)?.[1]
      const lossless = /\blossless\s*:\s*(true|false)/.exec(body)?.[1]
      formats[key] = {
        ...(quality ? { quality: Number(quality) } : {}),
        ...(lossless ? { lossless: lossless === 'true' } : {}),
      }
    }
    optimizer = {
      formats,
      includePublic: !/\bincludePublic\s*:\s*false/.test(args),
      logStats: !/\blogStats\s*:\s*false/.test(args),
    }
  }
  return { imagetools: uses('vite-imagetools', 'imagetools'), optimizer, missing }
}

function stripImports(code: string): string {
  return code.replace(/^\s*import\s.*$/gm, '')
}

/** Texto entre los paréntesis de la primera llamada a fn(...) */
function callArgs(code: string, fn: string): string {
  const start = stripImports(code).search(new RegExp(`\\b${fn}\\s*\\(`))
  if (start === -1) return ''
  const text = stripImports(code)
  let i = text.indexOf('(', start) + 1
  let depth = 1
  const from = i
  while (i < text.length && depth > 0) {
    if (text[i] === '(') depth++
    else if (text[i] === ')') depth--
    i++
  }
  return text.slice(from, i - 1)
}

/** Líneas de error reales de Vite 8 cuando vite.config importa un paquete que no está instalado */
export function missingPackageError(m: MissingPackage): string[] {
  const pad = ' '.repeat(String(m.line).length)
  return [
    `${CONFIG_FILE} (${m.line}:${m.column}) [UNRESOLVED_IMPORT] Could not resolve '${m.pkg}' in ${CONFIG_FILE}`,
    `${pad}  │ ${m.line} │ ${m.source.trim()}`,
    `${pad}  ╰─ Module not found, treating it as an external dependency`,
    '',
    `failed to load config from …/${CONFIG_FILE}`,
    'error during build:',
    `Error [ERR_MODULE_NOT_FOUND]: Cannot find package '${m.pkg}' imported from …/node_modules/.vite-temp/${CONFIG_FILE}.timestamp-….mjs`,
  ]
}

// ---------------------------------------------------------------------------
// vite-imagetools: import foto from './foto.jpg?w=480;960&format=webp&as=srcset'

export interface ImagetoolsOutput {
  width: number
  height: number
  format: ImageFormat
  bytes: number
  approximate: boolean
}

export interface ImagetoolsRequest {
  outputs: ImagetoolsOutput[]
  /** El import devuelve un srcset ("url 480w, url 960w") en vez de una URL */
  srcset: boolean
}

const IMAGETOOLS_DIRECTIVES = /^(w|h|width|height|format|quality|as|lossless)$/

/** ¿La consulta lleva directivas de vite-imagetools? */
export function isImagetoolsQuery(query: string): boolean {
  return query.split('&').some((p) => IMAGETOOLS_DIRECTIVES.test(p.split('=')[0] ?? ''))
}

function normalizeFormat(f: string): ImageFormat | null {
  const v = f.toLowerCase()
  if (v === 'jpeg' || v === 'jpg') return 'jpg'
  if (v === 'webp' || v === 'avif' || v === 'png') return v
  return null
}

/** Interpola en escala logarítmica entre las calidades medidas */
function byQuality(table: Record<number, number>, q: number): { bytes: number; exact: boolean } {
  if (table[q] !== undefined) return { bytes: table[q]!, exact: true }
  const qs = Object.keys(table)
    .map(Number)
    .sort((a, b) => a - b)
  const lo = [...qs].reverse().find((x) => x < q) ?? qs[0]!
  const hi = qs.find((x) => x > q) ?? qs.at(-1)!
  if (lo === hi) return { bytes: table[lo]!, exact: false }
  const t = (q - lo) / (hi - lo)
  const bytes = Math.exp(Math.log(table[lo]!) * (1 - t) + Math.log(table[hi]!) * t)
  return { bytes: Math.round(bytes), exact: false }
}

const isPortada = (e: ImageEntry) => e.bytes === PORTADA.bytes && e.format === 'jpg'

function encodedSize(
  source: ImageEntry,
  format: ImageFormat,
  quality: number,
  width: number,
): { bytes: number; exact: boolean } {
  const fullWidth = source.width ?? width
  if (isPortada(source)) {
    if (format === 'webp' && quality === 80 && PORTADA_WEBP_WIDTHS[width] !== undefined) {
      return { bytes: PORTADA_WEBP_WIDTHS[width]!, exact: true }
    }
    if (format === 'jpg' && quality === 75 && PORTADA_JPG75_WIDTHS[width] !== undefined) {
      return { bytes: PORTADA_JPG75_WIDTHS[width]!, exact: true }
    }
  }
  const table = format === 'png' ? null : PORTADA_QUALITY[format as 'jpg' | 'webp' | 'avif']
  const full = table ? byQuality(table, quality) : { bytes: source.bytes, exact: false }
  // Otra imagen: proporción respecto al original medida con la portada
  const scaled = isPortada(source) ? full.bytes : (full.bytes / PORTADA.bytes) * source.bytes
  const area = (width / fullWidth) ** 2
  return {
    bytes: Math.max(200, Math.round(scaled * area)),
    exact: full.exact && isPortada(source) && width === fullWidth,
  }
}

/** Lo que genera vite-imagetools para una consulta. null si la imagen no es rasterizada. */
export function imagetoolsRequest(source: FileEntry, query: string): ImagetoolsRequest | null {
  if (source.kind !== 'image' || source.format === 'svg') return null
  const params = new Map(
    query.split('&').map((p) => {
      const [k, v = ''] = p.split('=')
      return [k!, v] as const
    }),
  )
  const format = normalizeFormat(params.get('format') ?? source.format) ?? source.format
  const quality = Number(params.get('quality') ?? DEFAULT_QUALITY[format as 'jpg'] ?? 80)
  const fullWidth = source.width ?? 1600
  const fullHeight = source.height ?? Math.round((fullWidth * 9) / 16)
  const widths = (params.get('w') ?? params.get('width') ?? String(fullWidth))
    .split(';')
    .map(Number)
    .filter((w) => w > 0)
    // sharp no amplía: un ancho mayor que el original se queda en el original
    .map((w) => Math.min(w, fullWidth))
  const outputs = widths.map((width) => {
    const { bytes, exact } = encodedSize(source, format, quality, width)
    return {
      width,
      height: Math.round((fullHeight * width) / fullWidth),
      format,
      bytes,
      approximate: !exact,
    }
  })
  return { outputs, srcset: params.get('as') === 'srcset' }
}

// ---------------------------------------------------------------------------
// vite-plugin-image-optimizer

export const OPTIMIZER_TEST = /\.(jpe?g|png|gif|tiff|webp|svg|avif)$/i

export interface Optimization {
  /** Ruta relativa a dist/, como la escribe el plugin */
  name: string
  oldBytes: number
  newBytes: number
  /** El optimizado pesa más o igual: el plugin deja el original */
  skipped: boolean
  approximate: boolean
}

/** Peso de una imagen tras el plugin, con las opciones de su extensión */
export function optimizeImage(
  entry: FileEntry,
  extension: string,
  options: OptimizerOptions,
): { bytes: number; exact: boolean } | null {
  if (entry.kind !== 'image') return null
  const ext = extension.toLowerCase() as keyof OptimizerOptions['formats']
  const opts = options.formats[ext] ?? {}
  const known = KNOWN_LOSSLESS.find((k) => k.format === entry.format && k.bytes === entry.bytes)
  if (entry.format === 'svg') {
    return known
      ? { bytes: known.lossless, exact: true }
      : { bytes: Math.round(entry.bytes * 0.97), exact: false }
  }
  if (entry.format === 'png') {
    const q = opts.quality ?? 100
    if (known && q === 100) return { bytes: known.lossless, exact: true }
    return {
      bytes: Math.round(entry.bytes * (known ? known.lossless / known.bytes : 0.6)),
      exact: false,
    }
  }
  if (entry.format === 'jpg') {
    const q = opts.quality ?? 100
    const table = PORTADA_QUALITY.jpg
    const r = byQuality(table, q)
    if (isPortada(entry)) return r
    return { bytes: Math.round((r.bytes / PORTADA.bytes) * entry.bytes), exact: false }
  }
  // webp y avif: por defecto sin pérdida
  const lossless = opts.lossless ?? opts.quality === undefined
  if (lossless) {
    if (known) return { bytes: known.lossless, exact: true }
    return { bytes: Math.round(entry.bytes * 10), exact: false }
  }
  const q = opts.quality ?? DEFAULT_QUALITY[entry.format as 'webp']
  const table = PORTADA_QUALITY[entry.format as 'webp' | 'avif']
  const base = table[DEFAULT_QUALITY[entry.format as 'webp']] ?? entry.bytes
  return { bytes: Math.round((byQuality(table, q).bytes / base) * entry.bytes), exact: false }
}

export interface OptimizationError {
  name: string
  message: string
}

/** sharp optimiza las imágenes rasterizadas y SVGO los SVG; el plugin no los trae */
export function optimizerDependency(path: string): 'sharp' | 'svgo' {
  return /.svg$/i.test(path) ? 'svgo' : 'sharp'
}

/** Error real cuando falta sharp o svgo (Vite 8.4.1, plugin 2.0.3) */
export function missingDependencyMessage(pkg: string): string {
  return `Cannot find package '${pkg}' imported from …/node_modules/vite-plugin-image-optimizer/dist/index.js`
}

/** Registro del plugin tal como lo escribe en la terminal (sin colores) */
export function optimizerLog(items: Optimization[], errors: OptimizationError[] = []): string[] {
  return [...optimizedLog(items), ...errorLog(errors)]
}

function errorLog(errors: OptimizationError[]): string[] {
  if (errors.length === 0) return []
  const maxKey = Math.max(...errors.map((e) => e.name.length))
  return [
    '',
    '🚨 [vite-plugin-image-optimizer] - errors during optimization: ',
    ...errors.map((e) => `dist/${e.name}${' '.repeat(2 + maxKey - e.name.length)} ${e.message}`),
  ]
}

function optimizedLog(items: Optimization[]): string[] {
  if (items.length === 0) return []
  const ratio = (o: Optimization) => Math.floor(100 * (o.newBytes / o.oldBytes - 1))
  const maxKey = Math.max(...items.map((o) => o.name.length))
  const valueKey = Math.max(...items.map((o) => `${Math.floor(100 * ratio(o))}`.length))
  const kib = (b: number) => (b / 1024).toFixed(2)
  let original = 0
  let saved = 0
  const lines = items.map((o) => {
    const r = ratio(o)
    const pct = r > 0 ? `+${r}%` : `${r}%`
    const size = o.skipped
      ? `skipped original: ${kib(o.oldBytes)} kB <= optimized: ${kib(o.newBytes)} kB`
      : `${kib(o.oldBytes)} kB ⭢  ${kib(o.newBytes)} kB`
    if (!o.skipped) {
      original += o.oldBytes
      saved += o.oldBytes - o.newBytes
    }
    return `dist/${o.name}${' '.repeat(2 + maxKey - o.name.length)}${pct} ${' '.repeat(valueKey - `${r}`.length)} ${size}`
  })
  const total =
    saved > 0
      ? [
          '',
          `💰 total savings = ${kib(saved)}kB/${kib(original)}kB ≈ ${Math.round((saved / original) * 100)}%`,
        ]
      : []
  return [
    '',
    '✨ [vite-plugin-image-optimizer] - optimized images successfully: ',
    ...lines,
    ...total,
  ]
}
