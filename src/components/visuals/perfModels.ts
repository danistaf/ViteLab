/**
 * Modelos de las visuales de la fase 14 (rendimiento). Funciones puras sobre el proyecto del
 * alumno, para poder probarlas sin React.
 */
import { visit, type CachedRequest, type Visit } from '../../engine/perf/cache'
import {
  compressedSize,
  compressionOptions,
  COMPRESSIBLE,
  type Algorithm,
} from '../../engine/perf/compression'
import { simulateBuild } from '../../engine/simulator/build'
import { configBase } from '../../engine/terminal/terminal'
import type { ProjectSnapshot } from '../../engine/types'
import { entrySize, readText, writeText } from '../../engine/vfs/vfs'

export interface SizeCell {
  bytes: number
  /** file: el .gz o .br que hay en dist/; estimate: lo que pesaría (no hay archivo) */
  source: 'file' | 'estimate'
  approximate: boolean
}

export interface CompressionRow {
  path: string
  bytes: number
  gzip: SizeCell | null
  brotli: SizeCell | null
}

export interface CompressionModel {
  hasDist: boolean
  plugin: boolean
  rows: CompressionRow[]
  /** Archivos .gz y .br que hay en dist/ */
  files: number
}

function cell(dist: ProjectSnapshot, path: string, algorithm: Algorithm): SizeCell | null {
  const file = dist[path + (algorithm === 'gzip' ? '.gz' : '.br')]
  if (file?.kind === 'binary') return { bytes: file.bytes, source: 'file', approximate: false }
  const c = compressedSize(dist[path]!, algorithm)
  return c ? { bytes: c.bytes, source: 'estimate', approximate: c.approximate } : null
}

/** Lección 51: cada archivo de texto de dist/ con su peso original, con gzip y con Brotli */
export function compressionModel(vfs: ProjectSnapshot): CompressionModel {
  const paths = Object.keys(vfs)
    .filter((p) => p.startsWith('dist/') && COMPRESSIBLE.test(p) && vfs[p]!.kind !== 'dir')
    .sort((a, b) => entrySize(vfs[b]) - entrySize(vfs[a]))
  return {
    hasDist: vfs['dist/index.html']?.kind === 'text',
    plugin: compressionOptions(vfs) !== null,
    rows: paths.map((path) => ({
      path,
      bytes: entrySize(vfs[path]),
      gzip: cell(vfs, path, 'gzip'),
      brotli: cell(vfs, path, 'brotliCompress'),
    })),
    files: Object.keys(vfs).filter((p) => p.startsWith('dist/') && /\.(gz|br)$/.test(p)).length,
  }
}

export interface CacheScenario {
  id: Visit
  label: string
  requests: CachedRequest[]
  /** Rutas de dist/ que cambian de nombre en el deploy (solo deploy) */
  renamed: string[]
}

/** Cambio de ejemplo para la visita después de un deploy: otro color de acento en style.css */
export function changedCss(css: string): string {
  const swapped = css.replace(/--color-acento:\s*#[0-9a-fA-F]{3,6}/, '--color-acento: #b91c1c')
  return swapped !== css ? swapped : `${css}\n.cambio {\n  color: #b91c1c;\n}\n`
}

/**
 * Lección 52: las cuatro visitas con GitHub Pages. Se construye el proyecto dos veces con el
 * motor: tal como está y con un color distinto en style.css.
 */
export function cacheModel(vfs: ProjectSnapshot): CacheScenario[] | null {
  const css = readText(vfs, 'src/css/style.css')
  if (!css || !readText(vfs, 'index.html')) return null
  const base = configBase(vfs, 'build')
  const before = simulateBuild(vfs, { base })
  if (!before.ok) return null
  const after = simulateBuild(writeText(vfs, 'src/css/style.css', changedCss(css)), { base })
  if (!after.ok) return null
  const deploy = visit(after.dist, 'deploy', before.dist)
  const renamed = deploy
    .filter((r) => r.result === 'download' && !before.dist[r.path])
    .map((r) => r.path)
  return [
    { id: 'first', label: 'Primera visita', requests: visit(before.dist, 'first'), renamed: [] },
    {
      id: 'soon',
      label: 'Vuelve a los 5 minutos',
      requests: visit(before.dist, 'soon'),
      renamed: [],
    },
    {
      id: 'later',
      label: 'Vuelve una hora después',
      requests: visit(before.dist, 'later'),
      renamed: [],
    },
    {
      id: 'deploy',
      label: 'Vuelve después de publicar un cambio en style.css',
      requests: deploy,
      renamed,
    },
  ]
}
