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
import {
  configPlugins,
  imagetoolsRequest,
  isImagetoolsQuery,
  missingDependencyMessage,
  missingPackageError,
  OPTIMIZER_TEST,
  optimizerDependency,
  type OptimizationError,
  optimizeImage,
  optimizerLog,
  type Optimization,
} from '../images/images'
import { basename, entrySize, extension, isDir, isFile, readText } from '../vfs/vfs'
import {
  buildModuleGraph,
  htmlRefs,
  jsStaticImports,
  jsUrlImports,
  resolveSpecifier,
  type BrokenImport,
} from './graph'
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
  /** vite.config no se pudo cargar (falta un paquete): el build ni empieza */
  configError: boolean
  /** Imágenes generadas por vite-imagetools a partir de una consulta (?format=webp…) */
  imageVariants: { source: string; query: string; files: string[] }[]
  /** Lo que hizo vite-plugin-image-optimizer, en el orden de su registro */
  optimizations: Optimization[]
  /** Algún peso de imagen es una estimación (no hay medición real para esa imagen) */
  imagesApproximate: boolean
  /** Líneas que los plugins escriben después de «✓ built in» */
  pluginLog: string[]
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
    configError: false,
    imageVariants: [],
    optimizations: [],
    imagesApproximate: false,
    pluginLog: [],
  }

  const plugins = configPlugins(vfs)
  if (plugins.missing.length > 0) {
    result.configError = true
    result.errors.push(missingPackageError(plugins.missing[0]!).join('\n'))
    return result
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

  // Cómo llega cada recurso al JS: import sin consulta, import con consulta o new URL()
  const plainImports = new Set<string>()
  const urlImports = new Set<string>()
  const queryImports: { source: string; query: string }[] = []
  for (const m of modules.filter((x) => x.kind === 'js')) {
    const code = readText(vfs, m.path) ?? ''
    for (const spec of jsStaticImports(code)) {
      const resolved = resolveSpecifier(m.path, spec)
      if (!resolved) continue
      const query = /\?([^#]*)/.exec(spec)?.[1] ?? ''
      if (!query) plainImports.add(resolved)
      else if (!queryImports.some((q) => q.source === resolved && q.query === query)) {
        queryImports.push({ source: resolved, query })
      }
    }
    for (const spec of jsUrlImports(code)) {
      const resolved = resolveSpecifier(m.path, spec)
      if (resolved) urlImports.add(resolved)
    }
  }
  const viaImagetools = (q: { query: string }) => plugins.imagetools && isImagetoolsQuery(q.query)
  // Con vite-imagetools, una imagen que solo se importa con consulta no se copia tal cual
  const onlyVariants = (m: { path: string; importers: string[] }) =>
    !plainImports.has(m.path) &&
    !urlImports.has(m.path) &&
    m.importers.every((i) => graph.nodes[i]?.kind === 'js') &&
    queryImports.some((q) => q.source === m.path) &&
    queryImports.filter((q) => q.source === m.path).every(viaImagetools)

  // Recursos (imágenes, fuentes…): incrustados si son pequeños, con hash si no
  const assetUrl: Record<string, string> = {}
  const emittedAssets: string[] = []
  for (const m of modules.filter((x) => x.kind === 'asset')) {
    if (onlyVariants(m)) continue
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
    emittedAssets.push(`dist/${hashed}`)
  }

  // vite-imagetools genera un archivo por cada salida; sin el plugin, la consulta no hace nada
  const variantFiles: string[] = []
  for (const q of queryImports) {
    const key = `${q.source}?${q.query}`
    const source = vfs[q.source]
    const request = viaImagetools(q) && source ? imagetoolsRequest(source, q.query) : null
    if (!request || source?.kind !== 'image') {
      if (assetUrl[q.source]) assetUrl[key] = assetUrl[q.source]!
      continue
    }
    const name = basename(q.source).replace(/\.[^.]+$/, '')
    const files = request.outputs.map((o) => {
      const file = `assets/${name}-${contentHash(`${q.source}:${o.format}:${o.width}:${o.bytes}`)}.${o.format}`
      const path = `dist/${file}`
      if (!result.dist[path]) {
        result.dist[path] = {
          ...source,
          gzipBytes: undefined,
          format: o.format,
          bytes: o.bytes,
          width: o.width,
          height: o.height,
        }
        variantFiles.push(path)
      }
      if (o.approximate) result.imagesApproximate = true
      return { file, width: o.width }
    })
    assetUrl[key] = request.srcset
      ? files.map((f) => `${base}${f.file} ${f.width}w`).join(', ')
      : base + files[0]!.file
    result.imageVariants.push({
      source: q.source,
      query: q.query,
      files: files.map((f) => `dist/${f.file}`),
    })
  }

  const rewrite = (text: string, from: string) =>
    text.replace(/(["'(])(\.{0,2}\/[^"')\s]+)(["')])/g, (all, open, spec: string, close) => {
      const resolved = resolveSpecifier(from, spec)
      const query = /\?([^#]*)/.exec(spec)?.[1]
      const url = resolved && (assetUrl[`${resolved}?${query}`] ?? assetUrl[resolved])
      return url ? `${open}${url}${close}` : all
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
      const content = chunk.content
        .replace(/__CHUNK_([\w-]+)__/g, (all, name: string) =>
          files[name] ? basename(files[name]) : all,
        )
        .replace(/__ASSET:(.+?)__/g, (all, spec: string) => {
          // Captura hecha con vite-imagetools: sin el plugin, el código real sería otro
          if (
            spec.includes('?') &&
            !result.imageVariants.some((v) => `${v.source}?${v.query}` === spec)
          ) {
            result.jsApproximate = true
          }
          return assetUrl[spec] ?? assetUrl[spec.split('?')[0]!] ?? all
        })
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

  // vite-plugin-image-optimizer: recursos del bundle (generateBundle) y después public/ (closeBundle)
  if (plugins.optimizer) {
    const targets = [
      ...emittedAssets,
      ...variantFiles,
      ...(plugins.optimizer.includePublic ? publicFiles : []),
    ].filter((p) => OPTIMIZER_TEST.test(p))
    const errors: OptimizationError[] = []
    for (const path of targets) {
      const entry = result.dist[path]!
      const dependency = optimizerDependency(path)
      if (!isDir(vfs, `node_modules/${dependency}`)) {
        errors.push({
          name: path.slice('dist/'.length),
          message: missingDependencyMessage(dependency),
        })
        continue
      }
      const optimized = optimizeImage(entry, extension(path), plugins.optimizer)
      if (!optimized || entry.kind !== 'image') continue
      if (!optimized.exact) result.imagesApproximate = true
      const skipped = optimized.bytes >= entry.bytes
      result.optimizations.push({
        name: path.slice('dist/'.length),
        oldBytes: entry.bytes,
        newBytes: optimized.bytes,
        skipped,
        approximate: !optimized.exact,
      })
      if (!skipped) {
        result.dist[path] = { ...entry, gzipBytes: undefined, bytes: optimized.bytes }
      }
    }
    result.pluginLog = optimizerLog(plugins.optimizer.logStats ? result.optimizations : [], errors)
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
  // Tampoco cuenta las que el JS solo usa con new URL(); cada import con consulta es un módulo más
  const counted = graph.order.filter((p) => {
    const n = graph.nodes[p]!
    return (
      n.kind !== 'asset' ||
      plainImports.has(p) ||
      n.importers.some((i) => graph.nodes[i]?.kind === 'css')
    )
  })
  result.modules =
    counted.length +
    queryImports.length +
    (jsFile ? 2 : 1) +
    (result.jsChunks.some((c) => c.lazy) ? 1 : 0)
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
  if (result.configError) return result.errors.flatMap((e) => e.split('\n'))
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
    ...result.pluginLog,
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
