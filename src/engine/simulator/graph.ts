/**
 * Grafo de módulos: qué archivos alcanza el navegador (o el build) desde index.html
 * siguiendo <script type="module">, <link rel="stylesheet">, import y url() de CSS.
 */
import { applyAlias, configAliases, type Alias } from '../config/viteConfig'
import { renderHtml } from '../html/pages'
import type { ProjectSnapshot } from '../types'
import { dirname, exists, extension, isDir, isFile, normalizePath, readText } from '../vfs/vfs'

export type ModuleKind = 'html' | 'js' | 'css' | 'asset'

export interface ModuleNode {
  path: string
  kind: ModuleKind
  imports: string[]
  /** Parte de imports que se cargan con import() (fragmentos aparte en el build) */
  dynamicImports: string[]
  importers: string[]
}

export interface BrokenImport {
  from: string
  specifier: string
  resolved: string
}

export interface ModuleGraph {
  /** Módulos en el orden en que se descubren (orden de petición en dev) */
  order: string[]
  nodes: Record<string, ModuleNode>
  broken: BrokenImport[]
  /** Archivos de public/ referenciados con ruta absoluta */
  publicRefs: string[]
}

export function moduleKind(path: string): ModuleKind {
  const ext = extension(path)
  if (ext === 'html') return 'html'
  if (['js', 'mjs', 'ts'].includes(ext)) return 'js'
  if (['css', 'scss', 'sass'].includes(ext)) return 'css'
  return 'asset'
}

/** Resuelve un especificador relativo o absoluto. Los paquetes (bare) devuelven null. */
export function resolveSpecifier(from: string, spec: string, aliases: Alias[] = []): string | null {
  const clean = spec.split(/[?#]/)[0] ?? ''
  if (/^(https?:|data:|mailto:|tel:|#|\/\/)/.test(clean) || clean === '') return null
  // resolve.alias de vite.config: '@/js/x.js' → src/js/x.js
  const aliased = applyAlias(clean, aliases)
  if (aliased !== null) return aliased
  if (clean.startsWith('/')) return normalizePath(clean)
  if (clean.startsWith('./') || clean.startsWith('../')) {
    return normalizePath(`${dirname(from)}/${clean}`)
  }
  // En HTML y CSS una ruta sin ./ también es relativa
  if (moduleKind(from) !== 'js') return normalizePath(`${dirname(from)}/${clean}`)
  return null
}

/** Import sin ./, ../ ni /: un paquete de node_modules (o un alias) */
export function isBareSpecifier(spec: string): boolean {
  return !/^(\.{1,2}\/|\/|[a-z][\w+.-]*:|#)/i.test(spec)
}

/** El paquete de un import sin ruta está en node_modules/ */
export function packageInstalled(vfs: ProjectSnapshot, spec: string): boolean {
  const parts = spec.split('/')
  const name = spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]!
  return /^(@[\w.-]+\/)?[\w.-]+$/.test(name) && isDir(vfs, `node_modules/${name}`)
}

export interface HtmlRef {
  spec: string
  kind: 'script' | 'style' | 'asset'
}

export function htmlRefs(html: string): HtmlRef[] {
  const refs: HtmlRef[] = []
  for (const m of html.matchAll(
    /<script\b[^>]*\btype=["']module["'][^>]*\bsrc=["']([^"']+)["']/gi,
  )) {
    refs.push({ spec: m[1]!, kind: 'script' })
  }
  for (const m of html.matchAll(
    /<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*\btype=["']module["']/gi,
  )) {
    refs.push({ spec: m[1]!, kind: 'script' })
  }
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = m[0]
    const href = /\bhref=["']([^"']+)["']/i.exec(tag)?.[1]
    if (!href) continue
    refs.push({ spec: href, kind: /rel=["']stylesheet["']/i.test(tag) ? 'style' : 'asset' })
  }
  for (const m of html.matchAll(/<(?:img|source|video|audio)\b[^>]*\bsrc=["']([^"']+)["']/gi)) {
    refs.push({ spec: m[1]!, kind: 'asset' })
  }
  return refs
}

/** Especificadores cargados con import() dinámico */
export function jsDynamicImports(code: string): string[] {
  return [...code.matchAll(/\bimport\(\s*["']([^"']+)["']\s*\)/g)].map((m) => m[1]!)
}

const STATIC_IMPORT = /\bimport\s+(?:[\w*{}\s,$]+\s+from\s+)?["']([^"']+)["']/g
const NEW_URL = /\bnew\s+URL\(\s*["']([^"']+)["']\s*,\s*import\.meta\.url\s*\)/g

/** Especificadores de las sentencias import estáticas (import x from '…' e import '…') */
export function jsStaticImports(code: string): string[] {
  return [...code.matchAll(STATIC_IMPORT)].map((m) => m[1]!)
}

/** Especificadores usados con new URL('…', import.meta.url) */
export function jsUrlImports(code: string): string[] {
  return [...code.matchAll(NEW_URL)].map((m) => m[1]!)
}

export function jsImports(code: string): string[] {
  return [...jsStaticImports(code), ...jsDynamicImports(code), ...jsUrlImports(code)]
}

export function cssImports(css: string): string[] {
  const specs: string[] = []
  for (const m of css.matchAll(/@import\s+(?:url\()?["']?([^"')\s;]+)["']?\)?/g)) specs.push(m[1]!)
  for (const m of css.matchAll(/url\(\s*["']?([^"')]+?)["']?\s*\)/g)) {
    if (!css.slice(Math.max(0, m.index - 8), m.index).includes('@import')) specs.push(m[1]!)
  }
  return specs
}

export function buildModuleGraph(vfs: ProjectSnapshot, entry = 'index.html'): ModuleGraph {
  const graph: ModuleGraph = { order: [], nodes: {}, broken: [], publicRefs: [] }
  if (!isFile(vfs, entry)) return graph
  const aliases = configAliases(vfs)
  const queue = [entry]
  const add = (path: string) => {
    if (graph.nodes[path]) return
    graph.nodes[path] = {
      path,
      kind: moduleKind(path),
      imports: [],
      dynamicImports: [],
      importers: [],
    }
    graph.order.push(path)
    queue.push(path)
  }
  graph.nodes[entry] = {
    path: entry,
    kind: 'html',
    imports: [],
    dynamicImports: [],
    importers: [],
  }
  graph.order.push(entry)

  while (queue.length > 0) {
    const from = queue.shift()!
    const node = graph.nodes[from]!
    // El HTML, como lo recibe el navegador: con los includes ya sustituidos
    const text = node.kind === 'html' ? renderHtml(vfs, from).html : readText(vfs, from)
    if (text === undefined) continue
    const specs =
      node.kind === 'html'
        ? htmlRefs(text).map((r) => r.spec)
        : node.kind === 'js'
          ? jsImports(text)
          : node.kind === 'css'
            ? cssImports(text)
            : []
    const dynamic = node.kind === 'js' ? jsDynamicImports(text) : []
    for (const spec of specs) {
      const resolved = resolveSpecifier(from, spec, aliases)
      if (resolved === null) {
        // Un import sin ruta que no es un alias ni un paquete instalado: Vite no lo encuentra
        if (node.kind === 'js' && isBareSpecifier(spec) && !packageInstalled(vfs, spec)) {
          graph.broken.push({ from, specifier: spec, resolved: spec })
        }
        continue
      }
      // Las rutas absolutas pueden apuntar a public/
      const publicPath = `public/${resolved}`
      if (spec.startsWith('/') && !exists(vfs, resolved) && isFile(vfs, publicPath)) {
        if (!graph.publicRefs.includes(publicPath)) graph.publicRefs.push(publicPath)
        continue
      }
      if (!isFile(vfs, resolved)) {
        graph.broken.push({ from, specifier: spec, resolved })
        continue
      }
      if (!node.imports.includes(resolved)) node.imports.push(resolved)
      if (dynamic.includes(spec) && !node.dynamicImports.includes(resolved)) {
        node.dynamicImports.push(resolved)
      }
      add(resolved)
      const target = graph.nodes[resolved]!
      if (!target.importers.includes(from)) target.importers.push(from)
    }
  }
  return graph
}

/** Módulos que solo se alcanzan a través de un import() dinámico: no se cargan al abrir la página */
export function lazyModules(graph: ModuleGraph, entry = 'index.html'): Set<string> {
  const eager = new Set<string>()
  const visit = (p: string) => {
    if (eager.has(p)) return
    eager.add(p)
    const n = graph.nodes[p]
    if (!n) return
    for (const i of n.imports) if (!n.dynamicImports.includes(i)) visit(i)
  }
  visit(entry)
  return new Set(graph.order.filter((p) => !eager.has(p)))
}
