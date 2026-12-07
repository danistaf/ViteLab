/**
 * Build simulado: reproduce la estructura real de `vite build` para un proyecto
 * HTML/CSS/JS sin framework (nombres nombre-hash.ext, assets en dist/assets,
 * public/ copiado tal cual, imágenes pequeñas incrustadas).
 * El CSS reproduce la minificación de Lightning CSS. El JS sale de builds reales
 * capturados cuando el código coincide y, si no, de una aproximación (src/engine/js).
 */
import { gzipSync, strToU8 } from 'fflate'
import {
  LOGGED_HOOKS,
  hookLogs,
  inlinePlugins,
  visualizerOptions,
  visualizerReport,
  type LoggedHook,
} from '../config/plugins'
import { CAPTURED } from '../../content/realOutputs'
import type { FileEntry, ProjectSnapshot, SimEvent } from '../types'
import { lightningMinify } from '../css/css'
import { bundleJs, type JsChunk } from '../js/bundle'
import { buildInputs, renderHtml } from '../html/pages'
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
  isBareSpecifier,
  jsStaticImports,
  jsUrlImports,
  resolveSpecifier,
  type BrokenImport,
  type ModuleGraph,
} from './graph'
import { contentHash } from './hash'
import { configAliases } from '../config/viteConfig'
import { loadEnv } from '../config/env'
import {
  compressedEntry,
  compressFiles,
  compressionOptions,
  publicCompressionLog,
  type CompressedFile,
} from '../perf/compression'

/** Límite por defecto de build.assetsInlineLimit en Vite: 4 KiB */
export const ASSETS_INLINE_LIMIT = 4096

export interface BuildOptions {
  /** Modo (--mode): production por defecto. Decide qué archivos .env se leen */
  mode?: string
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
  /** Modo del build (production, staging…) */
  mode: string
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
  jsChunks: { path: string; modules: string[]; lazy: boolean; page?: string }[]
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
  /** console.log de los plugins escritos en vite.config.js, por hook */
  hookLog: Partial<Record<LoggedHook, string[]>>
  /** Archivos que el build escribe fuera de dist/ (el informe de rollup-plugin-visualizer) */
  rootFiles: ProjectSnapshot
  /** Archivos .gz y .br de vite-plugin-compression2, en orden de escritura */
  compressed: CompressedFile[]
  /** Líneas del plugin para los archivos de public/, justo antes de «✓ built in» */
  compressionLog: string[]
  /** Algún tamaño comprimido es una estimación (contenido fuera de la base del curso) */
  compressionApproximate: boolean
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
  const mode = options.mode ?? 'production'
  const base = normalizeBase(options.base ?? '/')
  const result: BuildResult = {
    ok: false,
    mode,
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
    hookLog: {},
    rootFiles: {},
    compressed: [],
    compressionLog: [],
    compressionApproximate: false,
  }

  const plugins = configPlugins(vfs)
  const aliases = configAliases(vfs)
  if (plugins.missing.length > 0) {
    result.configError = true
    result.errors.push(missingPackageError(plugins.missing[0]!).join('\n'))
    return result
  }

  const inline = inlinePlugins(vfs)
  for (const hook of LOGGED_HOOKS) {
    const logs = hookLogs(vfs, 'build', hook, inline)
    if (logs.length) result.hookLog[hook] = logs
  }

  const inputs = buildInputs(vfs)
  if (inputs === null) {
    result.errors.push(
      "La simulación no entiende el valor de input en vite.config.js: usa una lista de rutas, como ['index.html', 'servicios.html'].",
    )
    return result
  }
  const missingInput = inputs.find((p) => !isFile(vfs, p.path))
  if (missingInput) {
    result.errors.push(
      missingInput.path === 'index.html' && inputs.length === 1
        ? 'No se encuentra index.html en la raíz del proyecto: es el punto de entrada.'
        : `Build failed with 1 error:\n\n[UNRESOLVED_ENTRY] Cannot resolve entry module ${missingInput.path}.`,
    )
    return result
  }
  // Cada página, como la procesa Vite: variables %…% y los <load /> de vite-plugin-html-inject
  const pages = inputs.map((p) => ({ ...p, rendered: renderHtml(vfs, p.path, mode, true) }))
  const failedPage = pages.find((p) => p.rendered.error)
  if (failedPage) {
    result.errors.push(
      `Build failed with 1 error:\n\n[plugin vite:build-html] …/${failedPage.path}\nError: ${failedPage.rendered.error}`,
    )
    return result
  }

  const graphs = pages.map((p) => buildModuleGraph(vfs, p.path))
  const graph = mergeGraphs(graphs)
  const fatal = graph.broken.filter(
    (b) =>
      b.from.endsWith('.js') ||
      pages.some((p) => p.path === b.from && isEntryRef(p.rendered.html, b)),
  )
  // Un import sin ruta (alias que falta, paquete sin instalar): Rolldown para en el primero
  const bare = fatal.find((b) => b.resolved === b.specifier && isBareSpecifier(b.specifier))
  if (bare) result.errors.push(unresolvedBareMessage(bare))
  else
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
      const resolved = resolveSpecifier(m.path, spec, aliases)
      if (!resolved) continue
      const query = /\?([^#]*)/.exec(spec)?.[1] ?? ''
      if (!query) plainImports.add(resolved)
      else if (!queryImports.some((q) => q.source === resolved && q.query === query)) {
        queryImports.push({ source: resolved, query })
      }
    }
    for (const spec of jsUrlImports(code)) {
      const resolved = resolveSpecifier(m.path, spec, aliases)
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
    text.replace(
      /(["'(])((?:\.{0,2}\/|@\/)[^"')\s]+)(["')])/g,
      (all, open, spec: string, close) => {
        const resolved = resolveSpecifier(from, spec, aliases)
        const query = /\?([^#]*)/.exec(spec)?.[1]
        const url = resolved && (assetUrl[`${resolved}?${query}`] ?? assetUrl[resolved])
        return url ? `${open}${url}${close}` : all
      },
    )

  // JS: un fragmento de entrada por página, uno común si hay varias y otro por cada import()
  const bundle = bundleJs(
    vfs,
    pages.map((p, i) => ({ name: p.name, page: p.path, graph: graphs[i]! })),
    base,
    rewrite,
    { mode, vars: loadEnv(vfs, mode).exposed },
  )
  const sharedChunk = bundle?.chunks.find((c) => c.kind === 'shared')

  // CSS: el de cada página va en un archivo con el nombre de su entrada; con varias páginas,
  // el que comparten va con el fragmento común
  const cssConf = cssConfig(vfs)
  const cssGroups: { name: string; modules: string[]; pages: string[] }[] = []
  for (const path of graph.order.filter((p) => graph.nodes[p]!.kind === 'css')) {
    const using = pages.filter((_, i) => graphs[i]!.nodes[path]).map((p) => p.path)
    const name =
      pages.length === 1
        ? pages[0]!.name
        : using.length > 1
          ? (sharedChunk?.name ?? 'style')
          : pages.find((p) => p.path === using[0])!.name
    let group = cssGroups.find((g) => g.name === name)
    if (!group) {
      group = { name, modules: [], pages: [] }
      cssGroups.push(group)
    }
    group.modules.push(path)
    for (const p of using) if (!group.pages.includes(p)) group.pages.push(p)
  }
  const cssFiles: { file: string; pages: string[]; shared: boolean }[] = []
  for (const group of cssGroups) {
    const parts: string[] = []
    for (const m of group.modules) {
      const processed = processCssModule(vfs, m)
      if (processed.error) {
        result.errors.push(processed.error)
        return result
      }
      parts.push(rewrite(processed.css, m))
    }
    const css = cssConf.cssMinify
      ? minifyCss(parts.join('\n'), cssConf.cssTarget)
      : parts.join('\n')
    if (!css) continue
    const file = `assets/${group.name}-${contentHash(css)}.css`
    // Vite termina el archivo con un salto de línea
    result.dist[`dist/${file}`] = { kind: 'text', content: `${css}\n` }
    for (const m of group.modules) result.renamed[m] = `dist/${file}`
    cssFiles.push({ file, pages: group.pages, shared: group.pages.length > 1 })
  }
  // Primero el CSS común
  cssFiles.sort((a, b) => Number(b.shared) - Number(a.shared))

  const chunkFiles = new Map<JsChunk, string>()
  if (bundle) {
    result.jsApproximate = bundle.approximate
    const byName: Record<string, string> = {}
    // Primero los que otros importan: dinámicos y común; las entradas necesitan sus nombres
    const rank = { dynamic: 0, shared: 1, entry: 2 }
    const emitOrder = [...bundle.chunks].sort((a, b) => rank[a.kind] - rank[b.kind])
    for (const chunk of emitOrder) {
      const content = chunk.content
        .replace(/__CHUNK_([\w-]+)__/g, (all, name: string) =>
          byName[name] ? basename(byName[name]) : all,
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
      // El hash del fragmento también depende del CSS que lleva asociado (mismo nombre): en
      // Vite 8.4.1, cambiar solo style.css cambia el nombre del JS que lo importa (capturado)
      const ownCss = cssFiles
        .filter((c) => basename(c.file).startsWith(`${chunk.name}-`))
        .map((c) => c.file)
        .join('|')
      const file = `assets/${chunk.name}-${contentHash(ownCss ? `${content}\n${ownCss}` : content)}.js`
      if (chunk.kind !== 'entry') byName[chunk.name] = file
      chunkFiles.set(chunk, file)
      result.dist[`dist/${file}`] = { kind: 'text', content }
      for (const p of chunk.modules) result.renamed[p] = `dist/${file}`
    }
    result.jsChunks = bundle.chunks.map((c) => ({
      path: `dist/${chunkFiles.get(c)!}`,
      modules: c.modules,
      lazy: c.kind === 'dynamic',
      ...(c.page ? { page: c.page } : {}),
    }))
  }

  // Cada página: se quitan las entradas de src y se enlazan los archivos con hash
  for (const page of pages) {
    let outHtml = page.rendered.html
      .replace(/[ \t]*<script\b[^>]*\btype=["']module["'][^>]*><\/script>[ \t]*\r?\n?/gi, '')
      .replace(/[ \t]*<link\b[^>]*rel=["']stylesheet["'][^>]*>[ \t]*\r?\n?/gi, (tag) =>
        /href=["'](https?:)?\/\//.test(tag) ? tag : '',
      )
    outHtml = rewrite(outHtml, page.path)
    if (base !== '/') {
      // Rutas absolutas sin procesar (public/ y similares); los recursos con hash ya llevan la base
      outHtml = outHtml.replace(
        /(\b(?:href|src)=["'])\/(?!\/)([^"']*)/g,
        (all, attr: string, rest: string) =>
          `/${rest}`.startsWith(base) ? all : `${attr}${base}${rest}`,
      )
    }
    const entry = bundle?.chunks.find((c) => c.kind === 'entry' && c.page === page.path)
    const tags = [
      entry &&
        `    <script type="module" crossorigin src="${base}${chunkFiles.get(entry)}"></script>`,
      entry &&
        sharedChunk &&
        `    <link rel="modulepreload" crossorigin href="${base}${chunkFiles.get(sharedChunk)}">`,
      ...cssFiles
        .filter((c) => c.pages.includes(page.path))
        .map((c) => `    <link rel="stylesheet" crossorigin href="${base}${c.file}">`),
    ].filter(Boolean)
    if (tags.length > 0) {
      outHtml = outHtml.replace(/(\s*)<\/head>/i, `\n${tags.join('\n')}$1</head>`)
    }
    result.dist[`dist/${page.path}`] = { kind: 'text', content: outHtml }
    result.renamed[page.path] = `dist/${page.path}`
  }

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

  // vite-plugin-compression2: primero lo del bundle (sale en el informe), después public/
  const compression = compressionOptions(vfs)
  if (compression) {
    const bundleFiles = Object.keys(result.dist).filter((p) => !publicFiles.includes(p))
    const fromBundle = compressFiles(result.dist, bundleFiles, compression)
    const fromPublic = compressFiles(result.dist, publicFiles, compression)
    result.compressed = [...fromBundle, ...fromPublic]
    for (const f of result.compressed) result.dist[f.path] = compressedEntry(f)
    result.compressionLog = publicCompressionLog(fromPublic)
    result.compressionApproximate = result.compressed.some((f) => f.approximate)
  }
  const compressedPublic = new Set(
    result.compressed.filter((f) => publicFiles.includes(f.source)).map((f) => f.path),
  )

  // Informe con el orden de Vite: html y recursos juntos (de menor a mayor), css y js
  const line = (path: string): BuildReportLine => {
    const entry = result.dist[path]!
    const format = extension(path)
    return {
      path,
      bytes: entrySize(entry),
      gzipBytes: TEXT_FORMATS.has(format) ? gzipSize(entry) : undefined,
    }
  }
  const pagePaths = pages.map((p) => `dist/${p.path}`)
  const bySize = (a: BuildReportLine, b: BuildReportLine) => a.bytes - b.bytes
  const assetLines = Object.keys(result.dist)
    .filter(
      (p) =>
        pagePaths.includes(p) ||
        (!publicFiles.includes(p) &&
          !compressedPublic.has(p) &&
          (p.startsWith('dist/assets/') || /\.(gz|br)$/.test(p)) &&
          !/\.(css|js)$/.test(p)),
    )
    .map(line)
    .sort(bySize)
  result.report = [
    ...assetLines,
    ...cssFiles.map((c) => line(`dist/${c.file}`)).sort(bySize),
    ...result.jsChunks.map((c) => line(c.path)).sort(bySize),
  ]
  for (const r of [...result.report, ...publicFiles.map(line)]) {
    result.events.push({ type: 'emit', path: r.path, bytes: r.bytes })
  }
  // Vite no cuenta las imágenes que solo enlaza el HTML; sí suma cada página procesada,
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
    (bundle ? 2 : 1) +
    (result.jsChunks.some((c) => c.lazy) ? 1 : 0)
  const visualizer = visualizerOptions(vfs)
  if (visualizer) {
    result.rootFiles[visualizer.filename] = { kind: 'text', content: visualizerReport(visualizer) }
  }
  result.ok = true
  return result
}

/** Une los grafos de varias páginas en uno (para contar y procesar cada módulo una vez) */
function mergeGraphs(graphs: ModuleGraph[]): ModuleGraph {
  const merged: ModuleGraph = { order: [], nodes: {}, broken: [], publicRefs: [] }
  for (const g of graphs) {
    for (const p of g.order) {
      const n = g.nodes[p]!
      const m = merged.nodes[p]
      if (!m) {
        merged.nodes[p] = { ...n, imports: [...n.imports], importers: [...n.importers] }
        merged.order.push(p)
        continue
      }
      for (const i of n.importers) if (!m.importers.includes(i)) m.importers.push(i)
    }
    for (const b of g.broken) {
      if (!merged.broken.some((x) => x.from === b.from && x.specifier === b.specifier)) {
        merged.broken.push(b)
      }
    }
    for (const r of g.publicRefs) if (!merged.publicRefs.includes(r)) merged.publicRefs.push(r)
  }
  return merged
}

function isEntryRef(html: string, b: BrokenImport): boolean {
  return htmlRefs(html).some((r) => r.spec === b.specifier && r.kind !== 'asset')
}

export function normalizeBase(base: string): string {
  let b = base.trim() || '/'
  if (b === './' || b === '.') return './'
  if (!b.startsWith('/')) b = `/${b}`
  if (!b.endsWith('/')) b = `${b}/`
  return b
}

/** Error real de Vite 8.4.1 (Rolldown) con un import sin ruta que no se resuelve */
export function unresolvedBareMessage(b: BrokenImport): string {
  return [
    'Build failed with 1 error:',
    '',
    `Error: [vite]: Rolldown failed to resolve import "${b.specifier}" from "…/${b.from}".`,
    'This is most likely unintended because it can break your application at runtime.',
    'If you do want to externalize this module explicitly add it to',
    '`build.rolldownOptions.external`',
  ].join('\n')
}

/** Error real del servidor de desarrollo (vite:import-analysis) con el mismo import */
export function devUnresolvedMessage(b: BrokenImport): string {
  return `Failed to resolve import "${b.specifier}" from "${b.from}". Does the file exist?`
}

/** Vite trunca a dos decimales en kB (1 kB = 1000 bytes): 8709 → "8.70" */
export function formatKb(bytes: number): string {
  return (Math.floor(bytes / 10) / 100).toFixed(2)
}

/** Líneas de terminal con el formato de `vite build` */
export function formatBuildOutput(result: BuildResult, durationMs: number): string[] {
  if (result.configError) return result.errors.flatMap((e) => e.split('\n'))
  const hook = (h: LoggedHook) => result.hookLog[h] ?? []
  const head = [
    ...hook('config'),
    ...hook('configResolved'),
    `vite v${CAPTURED.vite} building client environment for ${result.mode}...`,
    ...hook('buildStart'),
  ]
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
    ...hook('buildEnd'),
    `✓ ${result.modules} modules transformed.`,
    ...result.warnings.map((w) => `⚠ ${w}`),
    'rendering chunks...',
    ...hook('generateBundle'),
    ...hook('writeBundle'),
    'computing gzip size...',
    ...lines,
    '',
    // vite-plugin-compression2 retiene «✓ built in» y lo escribe después de sus líneas
    ...(result.compressed.length > 0
      ? [
          ...result.pluginLog,
          ...(result.pluginLog.length > 0 ? ['', ''] : []),
          ...result.compressionLog,
          `✓ built in ${durationMs}ms`,
          ...hook('closeBundle'),
        ]
      : [`✓ built in ${durationMs}ms`, ...hook('closeBundle'), ...result.pluginLog]),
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
