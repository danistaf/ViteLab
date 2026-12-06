/**
 * Datos y cálculos de las visuales de CSS (fase 6). Todo se calcula con el motor CSS
 * simulado sobre el proyecto del alumno.
 */
import { hasNesting, lightningMinify, parseCss } from '../../engine/css/css'
import { processCssModule } from '../../engine/css/pipeline'
import type { CssTarget } from '../../engine/css/prefixData'
import { buildModuleGraph } from '../../engine/simulator/graph'
import type { ProjectSnapshot } from '../../engine/types'
import { readText } from '../../engine/vfs/vfs'

/** Hojas de estilos que carga la web, en orden */
export function projectSheets(vfs: ProjectSnapshot): string[] {
  const graph = buildModuleGraph(vfs)
  return graph.order.filter((p) => graph.nodes[p]?.kind === 'css')
}

/** Bloque de una regla en CSS con formato (desde «selector {» hasta su «}») */
export function ruleBlock(css: string, selector: string): string | null {
  const lines = css.split('\n')
  const start = lines.findIndex((l) => l.trim() === `${selector} {`)
  if (start === -1) return null
  const end = lines.findIndex((l, i) => i > start && l.trim() === '}')
  return lines.slice(start, end + 1).join('\n')
}

/** Regla en CSS minificado: «selector{…}» */
export function minifiedRule(css: string, selector: string): string | null {
  const i = css.indexOf(`${selector}{`)
  if (i === -1) return null
  return css.slice(i, css.indexOf('}', i) + 1)
}

/** CSS de origen y CSS que sirve el servidor de desarrollo, unidos */
export function devCss(vfs: ProjectSnapshot): { source: string; served: string; error?: string } {
  const sheets = projectSheets(vfs)
  const processed = sheets.map((p) => processCssModule(vfs, p))
  return {
    source: sheets.map((p) => readText(vfs, p) ?? '').join('\n'),
    served: processed.map((r) => r.css).join('\n'),
    error: processed.find((r) => r.error)?.error,
  }
}

export interface MinifyReport {
  sourceBytes: number
  minified: string
  minifiedBytes: number
  changes: string[]
}

const bytes = (s: string) => new TextEncoder().encode(s).length

/** Qué hace la minificación del build con el CSS del proyecto */
export function minifyReport(vfs: ProjectSnapshot, target: CssTarget = 'baseline'): MinifyReport {
  const { source, served } = devCss(vfs)
  const minified = lightningMinify(served, target)
  const changes: string[] = ['Quita espacios, saltos de línea y el último «;» de cada regla.']
  if (/\/\*/.test(source)) changes.push('Quita los comentarios.')
  if (/(^|[\s,(:])0\.\d/.test(source)) changes.push('Acorta los decimales: 0.5rem pasa a .5rem.')
  if (/rgba?\(|transparent/.test(source)) {
    changes.push('Escribe los colores más cortos: rgb(255 255 255 / 0.15) pasa a #ffffff26.')
  }
  if (/-webkit-|-moz-|-ms-/.test(minified)) {
    changes.push(
      'Añade los prefijos que necesitan los navegadores objetivo (y quita los que sobran).',
    )
  }
  if (hasNesting(parseCss(served)))
    changes.push('Deshace el anidamiento para los navegadores objetivo.')
  changes.push('Reordena algunas declaraciones dentro de cada regla (no cambia el resultado).')
  return { sourceBytes: bytes(source), minified, minifiedBytes: bytes(minified), changes }
}

/** Navegadores para comprobar compatibilidad (los tres primeros son los objetivos por defecto del build) */
export const BROWSERS = [
  { id: 'chrome111', name: 'Chrome', version: 111, label: 'Chrome 111' },
  { id: 'firefox114', name: 'Firefox', version: 114, label: 'Firefox 114' },
  { id: 'safari16.4', name: 'Safari', version: 16.4, label: 'Safari 16.4' },
  { id: 'safari15', name: 'Safari', version: 15, label: 'Safari 15' },
  { id: 'firefox102', name: 'Firefox', version: 102, label: 'Firefox 102' },
] as const

type BrowserName = 'Chrome' | 'Firefox' | 'Safari'

interface Support {
  /** Primera versión con soporte completo */
  full: number
  /** Primera versión con soporte parcial o con prefijo */
  partial?: number
  partialNote?: string
}

export interface CssFeature {
  id: string
  label: string
  test: (css: string) => boolean
  support: Record<BrowserName, Support>
  /** Qué hace el build por defecto (Lightning CSS) con esta característica */
  build: string
}

/** Soporte según caniuse-lite 1.0.30001830 (los datos que usa Autoprefixer), consultado el 5 dic 2026 */
export const CSS_FEATURES: CssFeature[] = [
  {
    id: 'supports',
    label: '@supports',
    test: (css) => /@supports\b/.test(css),
    support: { Chrome: { full: 28 }, Firefox: { full: 22 }, Safari: { full: 9 } },
    build: 'Si pregunta por una propiedad con prefijo, añade también la pregunta con -webkit-.',
  },
  {
    id: 'backdrop',
    label: 'backdrop-filter',
    test: (css) => /\bbackdrop-filter\s*:/.test(css),
    support: {
      Chrome: { full: 76 },
      Firefox: { full: 103 },
      Safari: { full: 18, partial: 9, partialNote: 'solo con -webkit-' },
    },
    build: 'Añade -webkit-backdrop-filter para Safari 16.4.',
  },
  {
    id: 'oklch',
    label: 'Colores oklch()',
    test: (css) => /oklch\(/.test(css),
    support: { Chrome: { full: 111 }, Firefox: { full: 113 }, Safari: { full: 15 } },
    build:
      'Lo deja: todos los objetivos lo entienden. Si había un color de respaldo antes, lo quita.',
  },
  {
    id: 'nesting',
    label: 'Anidamiento de CSS',
    test: (css) => hasNesting(parseCss(css)),
    support: {
      Chrome: { full: 120, partial: 112, partialNote: 'parcial' },
      Firefox: { full: 117 },
      Safari: { full: 17.2, partial: 16.5, partialNote: 'parcial' },
    },
    build: 'Lo deshace: Firefox 114 y Safari 16.4 no lo entienden.',
  },
  {
    id: 'has',
    label: ':has()',
    test: (css) => /:has\(/.test(css),
    support: { Chrome: { full: 105 }, Firefox: { full: 121 }, Safari: { full: 15.4 } },
    build: 'Lo deja tal cual: no hay forma de imitarlo.',
  },
  {
    id: 'balance',
    label: 'text-wrap: balance',
    test: (css) => /text-wrap\s*:\s*balance/.test(css),
    support: {
      Chrome: { full: 130, partial: 114, partialNote: 'parcial' },
      Firefox: { full: 121 },
      Safari: { full: 17.5 },
    },
    build: 'Lo deja: quien no lo entiende lo ignora y el título se ve como siempre.',
  },
]

export type SupportLevel = 'yes' | 'partial' | 'no'

export function supportIn(
  feature: CssFeature,
  browser: (typeof BROWSERS)[number],
): { level: SupportLevel; note?: string } {
  const s = feature.support[browser.name]
  if (browser.version >= s.full) return { level: 'yes' }
  if (s.partial !== undefined && browser.version >= s.partial) {
    return { level: 'partial', note: s.partialNote }
  }
  return { level: 'no' }
}

/** Número real de navegadores de cada consulta (Browserslist 4.29.6, 5 dic 2026) */
export const QUERY_OPTIONS = [
  { query: 'defaults', browsers: 34, note: 'La consulta por defecto si no pones ninguna.' },
  { query: 'last 2 versions', browsers: 30, note: 'Incluye Internet Explorer 10 y 11.' },
  { query: '> 1%', browsers: 13, note: 'Navegadores con más del 1 % de uso mundial.' },
  { query: 'safari >= 15', browsers: 36, note: 'Solo Safari 15 o posterior.' },
  { query: 'chrome >= 120', browsers: 39, note: 'Solo Chrome 120 o posterior.' },
  { query: 'ie 11', browsers: 1, note: 'Internet Explorer 11, ya retirado.' },
  {
    query: 'defaults, safari >= 15',
    browsers: 67,
    note: 'Los de defaults más Safari 15 o posterior.',
  },
] as const
