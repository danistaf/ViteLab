/**
 * Build simulado: reproduce la estructura real de `vite build` para un proyecto
 * HTML/CSS/JS sin framework (nombres nombre-hash.ext, assets en dist/assets,
 * public/ copiado tal cual, imágenes pequeñas incrustadas).
 * El CSS reproduce la minificación de Lightning CSS. El JS sale de builds reales
 * capturados cuando el código coincide y, si no, de una aproximación (src/engine/js).
 */
import { gzipSync, strToU8 } from 'fflate'
import { CAPTURED } from '../../content/realOutputs'
import type { FileEntry, ProjectSnapshot, SimEvent } from '../types'
import { lightningMinify } from '../css/css'
import { bundleJs } from '../js/bundle'
import { cssConfig, processCssModule } from '../css/pipeline'
import type { CssTarget } from '../css/prefixData'
import { basename, entrySize, extension, isFile, readText } from '../vfs/vfs'
import { buildModuleGraph, htmlRefs, resolveSpecifier, type BrokenImport } from './graph'
import { contentHash } from './hash'

/** Límite por defecto de build.assetsInlineLimit en Vite: 4 KiB */
export const ASSETS_INLINE_LIMIT = 4096

export interface BuildOptions {
  /** Opción base de vite.config (por defecto "/") */
  base?: string
}

export interface BuildReportLine {
  path: string
  bytes: number
  gzipBytes?: number
}

export interface BuildResult {
  ok: boolean
  dist: ProjectSnapshot
  report: BuildReportLine[]
  /** "✓ N modules transformed." */
  modules: number
  errors: string[]
  warnings: string[]
  events: SimEvent[]
  /** Ruta original → ruta en dist (para el comparador antes/después) */
  renamed: Record<string, string>
  /** El JS de dist/ es una aproximación (el código no coincide con ningún build real capturado) */
  jsApproximate: boolean
  /** Fragmentos de JS en dist/: el de entrada primero; lazy si se cargan con import() */
  jsChunks: { path: string; modules: string[]; lazy: boolean }[]
}

const TEXT_FORMATS = new Set(['html', 'css', 'js', 'svg', 'json', 'txt', 'xml'])

export { minifyJs } from '../js/bundle'

/** Minifica como Vite 8 (Lightning CSS), para el objetivo por defecto si no se indica otro */
export function minifyCss(css: string, target: CssTarget = 'baseline'): string {
  return lightningMinify(css, target)
}

function gzipSize(entry: FileEntry): number | undefined {
  if (entry.kind === 'text') return gzipSync(strToU8(entry.content)).length
  if (entry.kind === 'image') return entry.gzipBytes
  return undefined
}

/** Simula `vite build`. Puro y determinista. */
export function simulateBuild(vfs: ProjectSnapshot, options: BuildOptions = {}): BuildResult {
  const base = normalizeBase(options.base ?? '/')
  const result: BuildResult = {
    ok: false,
    dist: {},
    report: [],
    modules: 0,
    errors: [],
    warnings: [],
    events: [],
    renamed: {},
    jsApproximate: false,
    jsChunks: [],
  }

  const html = readText(vfs, 'index.html')
  if (html === undefined) {
    result.errors.push(
      'No se encuentra index.html en la raíz del proyecto: es el punto de entrada.',
    )
    return result
  }

  const graph = buildModuleGraph(vfs)
  const fatal = graph.broken.filter((b) => b.from.endsWith('.js') || isEntryRef(html, b))
  for (const b of fatal) {
    result.errors.push(`No se pudo resolver "${b.specifier}" importado desde ${b.from}`)
  }
  for (const b of graph.broken.filter((x) => !fatal.includes(x))) {
    result.warnings.push(
      `${b.specifier} referenciado en ${b.from} no se encontró al compilar: se deja tal cual para resolverlo en tiempo de ejecución.`,
    )
  }
  if (result.errors.length > 0) return result

  const modules = graph.order.map((p) => graph.nodes[p]!)
  for (const m of modules) result.events.push({ type: 'transform', path: m.path })

  // Recursos (imágenes, fuentes…): incrustados si son pequeños, con hash si no
  const assetUrl: Record<string, string> = {}
  for (const m of modules.filter((x) => x.kind === 'asset')) {
    const entry = vfs[m.path]!
    const bytes = entrySize(entry)
    if (bytes < ASSETS_INLINE_LIMIT) {
      assetUrl[m.path] = `data:…(${bytes} bytes incrustados)`
      continue
    }
    const name = basename(m.path).replace(/\.[^.]+$/, '')
    const hashed = `assets/${name}-${contentHash(`${m.path}:${JSON.stringify(entry)}`)}.${extension(m.path)}`
    assetUrl[m.path] = base + hashed
    result.dist[`dist/${hashed}`] = entry
    result.renamed[m.path] = `dist/${hashed}`
  }

  const rewrite = (text: string, from: string) =>
    text.replace(/(["'(])(\.{0,2}\/[^"')\s]+)(["')])/g, (all, open, spec, close) => {
      const resolved = resolveSpecifier(from, spec)
      return resolved && assetUrl[resolved] ? `${open}${assetUrl[resolved]}${close}` : all
    })

  // CSS: todo el CSS alcanzable se une en un único archivo
  const cssConf = cssConfig(vfs)
  const cssParts: string[] = []
  for (const m of modules.filter((x) => x.kind === 'css')) {
    const processed = processCssModule(vfs, m.path)
    if (processed.error) {
      result.errors.push(processed.error)
      return result
    }
    cssParts.push(rewrite(processed.css, m.path))
  }
  const css = cssConf.cssMinify
    ? minifyCss(cssParts.join('\n'), cssConf.cssTarget)
    : cssParts.join('\n')
  let cssFile: string | null = null
  if (css) {
    cssFile = `assets/index-${contentHash(css)}.css`
    // Vite termina el archivo con un salto de línea
    result.dist[`dist/${cssFile}`] = { kind: 'text', content: `${css}\n` }
    for (const m of modules.filter((x) => x.kind === 'css')) {
      result.renamed[m.path] = `dist/${cssFile}`
    }
  }

  // JS: un fragmento de entrada y otro por cada módulo que se carga con import()
  const bundle = bundleJs(vfs, graph, base, rewrite)
  let jsFile: string | null = null
  if (bundle) {
    result.jsApproximate = bundle.approximate
    const files: Record<string, string> = {}
    // Primero los fragmentos dinámicos: la entrada necesita sus nombres con hash
    for (const chunk of [...bundle.chunks.slice(1), bundle.chunks[0]!]) {
      const content = chunk.content.replace(/__CHUNK_([\w-]+)__/g, (all, name: string) =>
        files[name] ? basename(files[name]) : all,
      )
      const file = `assets/${chunk.name}-${contentHash(content)}.js`
      files[chunk.name] = file
      result.dist[`dist/${file}`] = { kind: 'text', content }
      for (const p of chunk.modules) result.renamed[p] = `dist/${file}`
      result.jsChunks.unshift({ path: `dist/${file}`, modules: chunk.modules, lazy: chunk.dynamic })
    }
    jsFile = files.index ?? null
  }

  // index.html: se quitan las entradas de src y se enlazan los archivos con hash
  let outHtml = html
    .replace(/[ \t]*<script\b[^>]*\btype=["']module["'][^>]*><\/script>[ \t]*\r?\n?/gi, '')
    .replace(/[ \t]*<link\b[^>]*rel=["']stylesheet["'][^>]*>[ \t]*\r?\n?/gi, (tag) =>
      /href=["'](https?:)?\/\//.test(tag) ? tag : '',
    )
  outHtml = rewrite(outHtml, 'index.html')
  if (base !== '/') {
    // Rutas absolutas sin procesar (public/ y similares); los recursos con hash ya llevan la base
    outHtml = outHtml.replace(
      /(\b(?:href|src)=["'])\/(?!\/)([^"']*)/g,
      (all, attr: string, rest: string) =>
        `/${rest}`.startsWith(base) ? all : `${attr}${base}${rest}`,
    )
  }
  const tags = [
    jsFile && `    <script type="module" crossorigin src="${base}${jsFile}"></script>`,
    cssFile && `    <link rel="stylesheet" crossorigin href="${base}${cssFile}">`,
  ].filter(Boolean)
  if (tags.length > 0) outHtml = outHtml.replace(/(\s*)<\/head>/i, `\n${tags.join('\n')}$1</head>`)
  result.dist['dist/index.html'] = { kind: 'text', content: outHtml }
  result.renamed['index.html'] = 'dist/index.html'

  // public/ se copia tal cual a la raíz de dist/
  const publicFiles: string[] = []
  for (const [path, entry] of Object.entries(vfs)) {
    if (path.startsWith('public/') && entry.kind !== 'dir') {
      const target = `dist/${path.slice('public/'.length)}`
      result.dist[target] = entry
      result.renamed[path] = target
      publicFiles.push(target)
    }
  }

  // Informe con el orden de Vite: html, recursos (de menor a mayor), css y js
  const line = (path: string): BuildReportLine => {
    const entry = result.dist[path]!
    const format = extension(path)
    return {
      path,
      bytes: entrySize(entry),
      gzipBytes: TEXT_FORMATS.has(format) ? gzipSize(entry) : undefined,
    }
  }
  const assetLines = Object.keys(result.dist)
    .filter((p) => p.startsWith('dist/assets/') && !/\.(css|js)$/.test(p))
    .map(line)
    .sort((a, b) => a.bytes - b.bytes)
  result.report = [
    line('dist/index.html'),
    ...assetLines,
    ...(cssFile ? [line(`dist/${cssFile}`)] : []),
    ...result.jsChunks.map((c) => line(c.path)).sort((a, b) => a.bytes - b.bytes),
  ]
  for (const r of [...result.report, ...publicFiles.map(line)]) {
    result.events.push({ type: 'emit', path: r.path, bytes: r.bytes })
  }
  // Vite no cuenta las imágenes que solo enlaza index.html; sí suma el index.html procesado,
  // el polyfill de modulepreload y, si hay import(), el ayudante de precarga
  const counted = graph.order.filter((p) => {
    const n = graph.nodes[p]!
    return n.kind !== 'asset' || n.importers.some((i) => graph.nodes[i]?.kind !== 'html')
  })
  result.modules =
    counted.length + (jsFile ? 2 : 1) + (result.jsChunks.some((c) => c.lazy) ? 1 : 0)
  result.ok = true
  return result
}

function isEntryRef(html: string, b: BrokenImport): boolean {
  return (
    b.from === 'index.html' &&
    htmlRefs(html).some((r) => r.spec === b.specifier && r.kind !== 'asset')
  )
}

export function normalizeBase(base: string): string {
  let b = base.trim() || '/'
  if (b === './' || b === '.') return './'
  if (!b.startsWith('/')) b = `/${b}`
  if (!b.endsWith('/')) b = `${b}/`
  return b
}

/** Vite trunca a dos decimales en kB (1 kB = 1000 bytes): 8709 → "8.70" */
export function formatKb(bytes: number): string {
  return (Math.floor(bytes / 10) / 100).toFixed(2)
}

/** Líneas de terminal con el formato de `vite build` */
export function formatBuildOutput(result: BuildResult, durationMs: number): string[] {
  const head = [`vite v${CAPTURED.vite} building client environment for production...`]
  if (!result.ok) {
    return [
      ...head,
      'transforming...',
      '✗ Build failed',
      'error during build:',
      ...result.errors.flatMap((e) => e.split('\n')),
    ]
  }
  const nameWidth = Math.max(...result.report.map((r) => r.path.length)) + 2
  const sizeWidth = Math.max(...result.report.map((r) => formatKb(r.bytes).length))
  const gzWidth = Math.max(
    0,
    ...result.report
      .filter((r) => r.gzipBytes !== undefined)
      .map((r) => formatKb(r.gzipBytes!).length),
  )
  const lines = result.report.map((r) => {
    const size = `${r.path.padEnd(nameWidth)}${formatKb(r.bytes).padStart(sizeWidth)} kB`
    return r.gzipBytes === undefined
      ? size
      : `${size} │ gzip: ${formatKb(r.gzipBytes).padStart(gzWidth)} kB`
  })
  return [
    ...head,
    'transforming...',
    `✓ ${result.modules} modules transformed.`,
    ...result.warnings.map((w) => `⚠ ${w}`),
    'rendering chunks...',
    'computing gzip size...',
    ...lines,
    '',
    `✓ built in ${durationMs}ms`,
  ]
}

/** Devuelve true si el proyecto tiene una carpeta dist/ generada. */
export function hasDist(vfs: ProjectSnapshot): boolean {
  return isFile(vfs, 'dist/index.html')
}

/**
 * dist/ visto como lo sirve un servidor: la raíz del sitio es dist/ y, si hay `base`
 * (por ejemplo /mi-web/), los archivos cuelgan de esa subcarpeta, como en GitHub Pages.
 */
export function distSite(vfs: ProjectSnapshot, base = '/'): ProjectSnapshot {
  const b = normalizeBase(base)
  const prefix = b === '/' || b === './' ? '' : b.replace(/^\/|\/$/g, '') + '/'
  const site: ProjectSnapshot = {}
  for (const [k, v] of Object.entries(vfs)) {
    if (k.startsWith('dist/')) site[prefix + k.slice('dist/'.length)] = v
  }
  return site
}
