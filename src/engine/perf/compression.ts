/**
 * vite-plugin-compression2 (2.5.4) simulado: escribe junto a cada archivo de dist/ su versión
 * .gz y .br, como hace el plugin real en el build.
 *
 * Comportamiento comprobado con el plugin real (7 dic 2026, scratch cap14):
 * - Por defecto comprime con gzip (nivel 9) y Brotli (calidad 11) los archivos que coinciden con
 *   /\.(html|xml|css|json|js|mjs|svg|yaml|yml|toml)$/; las imágenes no.
 * - threshold: solo los archivos de ese tamaño o más (en bytes).
 * - Si el resultado no es más pequeño que el original, no lo escribe (skipIfLargerOrEqual).
 * - Los archivos del bundle salen en el informe de Vite; los de public/ (favicon.svg) se
 *   comprimen al final y el plugin los escribe él mismo justo antes de «✓ built in».
 *
 * Los tamaños exactos salen de una base generada con zlib de Node (mismo compresor y opciones que
 * el plugin) para los archivos del curso. Para otro contenido, gzip se calcula con fflate y Brotli
 * se estima; el resultado lo indica.
 */
import { gzipSync, strToU8 } from 'fflate'
import { COMPRESSION_KB } from '../../content/compressionKnowledge'
import type { FileEntry, ProjectSnapshot } from '../types'
import { isDir, readText } from '../vfs/vfs'
import { textHash } from '../quality/prettier'

export const COMPRESSION_PACKAGE = 'vite-plugin-compression2'
export const COMPRESSION_VERSION = '2.5.4'
export const COMPRESSIBLE = /\.(html|xml|css|json|js|mjs|svg|yaml|yml|toml)$/

export type Algorithm = 'gzip' | 'brotliCompress'

export interface CompressionOptions {
  algorithms: Algorithm[]
  threshold: number
  /** Opciones que la simulación no reproduce (se ignoran y se avisa) */
  unsupported: string[]
}

export const EXTENSION: Record<Algorithm, string> = { gzip: '.gz', brotliCompress: '.br' }

const ALIASES: Record<string, Algorithm> = {
  gzip: 'gzip',
  gz: 'gzip',
  brotliCompress: 'brotliCompress',
  brotli: 'brotliCompress',
  br: 'brotliCompress',
}

function configText(vfs: ProjectSnapshot): string {
  return readText(vfs, 'vite.config.js') ?? readText(vfs, 'vite.config.ts') ?? ''
}

/** Opciones de compression() en vite.config, o null si el plugin no está en la lista plugins */
export function compressionOptions(vfs: ProjectSnapshot): CompressionOptions | null {
  const config = configText(vfs).replace(/\/\/.*$/gm, '')
  const imp = /^\s*import\s*\{([^}]*)\}\s*from\s*['"]vite-plugin-compression2['"]/m.exec(config)
  if (!imp) return null
  const local = /\bcompression\b(?:\s+as\s+(\w+))?/.exec(imp[1]!)
  if (!local) return null
  const fn = local[1] ?? 'compression'
  const body = config.replace(/^\s*import\s.*$/gm, '')
  const start = body.search(new RegExp(`\\b${fn}\\s*\\(`))
  if (start === -1) return null
  let i = body.indexOf('(', start) + 1
  let depth = 1
  const from = i
  while (i < body.length && depth > 0) {
    if (body[i] === '(') depth++
    else if (body[i] === ')') depth--
    i++
  }
  const args = body.slice(from, i - 1)
  const options: CompressionOptions = {
    algorithms: ['gzip', 'brotliCompress'],
    threshold: 0,
    unsupported: [],
  }
  const list = /\balgorithms\s*:\s*\[([^\]]*)\]/.exec(args)?.[1]
  if (list !== undefined) {
    options.algorithms = []
    for (const m of list.matchAll(/['"]([\w]+)['"]/g)) {
      const a = ALIASES[m[1]!]
      if (a && !options.algorithms.includes(a)) options.algorithms.push(a)
      else if (!a) options.unsupported.push(`algoritmo ${m[1]}`)
    }
    if (/defineAlgorithm/.test(list)) options.unsupported.push('defineAlgorithm')
  }
  const threshold = /\bthreshold\s*:\s*(\d+)/.exec(args)?.[1]
  if (threshold) options.threshold = Number(threshold)
  for (const key of [
    'include',
    'exclude',
    'filename',
    'deleteOriginalAssets',
    'skipIfLargerOrEqual',
  ])
    if (new RegExp(`\\b${key}\\s*:`).test(args)) options.unsupported.push(key)
  return options
}

export function compressionInstalled(vfs: ProjectSnapshot): boolean {
  return isDir(vfs, `node_modules/${COMPRESSION_PACKAGE}`)
}

/** Imágenes SVG del curso (no tienen texto en el simulador): tamaños reales por peso */
const SVG_KB: Record<number, [number, number]> = {
  9522: [1482, 1233], // favicon.svg optimizado por vite-plugin-image-optimizer
  9523: [1488, 1239], // favicon.svg original
}

export interface Compressed {
  bytes: number
  /** No es la medida real del compresor (contenido fuera de la base del curso) */
  approximate: boolean
}

/** Clave de la base: hash del texto y su longitud */
export const compressionKey = (text: string) => `${textHash(text)}|${text.length}`

/** Tamaño comprimido de un archivo de texto (o SVG del curso) con el algoritmo indicado */
export function compressedSize(entry: FileEntry, algorithm: Algorithm): Compressed | null {
  const index = algorithm === 'gzip' ? 0 : 1
  if (entry.kind === 'text') {
    const known = COMPRESSION_KB[compressionKey(entry.content)]
    if (known) return { bytes: known[index], approximate: false }
    const gz = gzipSync(strToU8(entry.content), { level: 9 }).length
    return { bytes: index === 0 ? gz : Math.round(gz * 0.8), approximate: true }
  }
  if (entry.kind === 'image' && entry.format === 'svg') {
    const known = SVG_KB[entry.bytes]
    if (known) return { bytes: known[index], approximate: false }
    const gz = entry.gzipBytes ?? Math.round(entry.bytes * 0.16)
    return { bytes: index === 0 ? gz : Math.round(gz * 0.8), approximate: true }
  }
  return null
}

export interface CompressedFile {
  /** Ruta del archivo comprimido (dist/…/x.js.gz) */
  path: string
  source: string
  algorithm: Algorithm
  bytes: number
  approximate: boolean
}

/**
 * Comprime los archivos indicados (rutas de dist/) como el plugin: cada archivo, cada algoritmo
 * en orden; se omite si pesa menos que threshold o si el resultado no es más pequeño.
 */
export function compressFiles(
  dist: ProjectSnapshot,
  paths: string[],
  options: CompressionOptions,
): CompressedFile[] {
  const out: CompressedFile[] = []
  for (const path of paths) {
    const entry = dist[path]
    if (!entry || !COMPRESSIBLE.test(path)) continue
    const size =
      entry.kind === 'text'
        ? new TextEncoder().encode(entry.content).length
        : entry.kind === 'image'
          ? entry.bytes
          : 0
    if (size < options.threshold) continue
    for (const algorithm of options.algorithms) {
      const c = compressedSize(entry, algorithm)
      if (!c || c.bytes >= size) continue
      out.push({
        path: path + EXTENSION[algorithm],
        source: path,
        algorithm,
        bytes: c.bytes,
        approximate: c.approximate,
      })
    }
  }
  return out
}

export function compressedEntry(file: CompressedFile): FileEntry {
  return {
    kind: 'binary',
    bytes: file.bytes,
    description: `${file.source.split('/').pop()} comprimido con ${
      file.algorithm === 'gzip' ? 'gzip' : 'Brotli'
    }`,
  }
}

/** Líneas que escribe el plugin para los archivos de public/ («dist/favicon.svg.gz     1.48 kB») */
export function publicCompressionLog(files: CompressedFile[]): string[] {
  if (files.length === 0) return []
  const width = Math.max(...files.map((f) => f.path.length))
  return files.map((f) => {
    const file = f.path.slice('dist/'.length)
    return `dist/${file.padEnd(width)}${(f.bytes / 1000).toFixed(2)} kB`
  })
}
