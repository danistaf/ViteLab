/**
 * Simulador de Vite: dev, build y preview como secuencias de eventos
 * que comparten estado con el árbol de archivos.
 */
import type { HmrUpdate, ProjectSnapshot, SimEvent } from '../types'
import { normalizePath, readText } from '../vfs/vfs'
import { distSite, normalizeBase, simulateBuild, type BuildOptions } from './build'
import { buildModuleGraph, lazyModules } from './graph'
import { htmlPages, includedPartials } from '../html/pages'

export type SimMode = 'dev' | 'build' | 'preview'

/**
 * dev: el navegador pide index.html y después cada módulo según lo va importando.
 * Lo que se carga con import() no se pide al abrir la página, sino cuando se ejecuta.
 */
export function devRequests(vfs: ProjectSnapshot): SimEvent[] {
  const graph = buildModuleGraph(vfs)
  const lazy = lazyModules(graph)
  return [
    ...graph.order.filter((p) => !lazy.has(p)).map((path) => ({ type: 'request' as const, path })),
    ...graph.publicRefs.map((path) => ({ type: 'request' as const, path })),
  ]
}

/**
 * Qué hace Vite en dev cuando cambia un archivo:
 * - CSS importado: actualización en caliente sin recargar (se conserva el estado de la página).
 * - JS que acepta HMR (import.meta.hot.accept) o que tiene un importador que lo acepta: módulo nuevo sin recargar.
 * - Otro JS o index.html: recarga completa de la página.
 * - Archivo incluido con <load /> (vite-plugin-html-inject) u otra página HTML: recarga completa.
 * - Archivo que la página no usa: nada.
 */
export function hmrUpdate(vfs: ProjectSnapshot, changedPath: string): HmrUpdate {
  const path = normalizePath(changedPath)
  const graph = buildModuleGraph(vfs)
  const node = graph.nodes[path]
  if (!node) {
    if (graph.publicRefs.includes(path)) return 'full-reload'
    if (path.endsWith('.html') && htmlPages(vfs).includes(path)) return 'full-reload'
    return includedPartials(vfs).includes(path) ? 'full-reload' : 'none'
  }
  if (node.kind === 'html') return 'full-reload'
  if (node.kind === 'css') return 'css'
  if (node.kind === 'asset') return 'full-reload'
  // Busca un límite de HMR subiendo por los importadores
  const seen = new Set<string>()
  const accepts = (p: string): boolean => {
    if (seen.has(p)) return false
    seen.add(p)
    const n = graph.nodes[p]
    if (!n || n.kind !== 'js') return false
    if (/import\.meta\.hot\.accept\(/.test(readText(vfs, p) ?? '')) return true
    return n.importers.length > 0 && n.importers.every(accepts)
  }
  return accepts(path) ? 'js' : 'full-reload'
}

export function buildEvents(vfs: ProjectSnapshot, options?: BuildOptions): SimEvent[] {
  return simulateBuild(vfs, options).events
}

/**
 * preview: el servidor entrega dist/ (no src/): primero el HTML, después lo que enlaza.
 * Con `base`, el sitio cuelga de esa subcarpeta (como en GitHub Pages).
 */
export function previewRequests(vfs: ProjectSnapshot, base = '/'): SimEvent[] {
  const b = normalizeBase(base)
  const prefix = b === '/' || b === './' ? '' : b.replace(/^\/|\/$/g, '') + '/'
  const site = distSite(vfs, b)
  const graph = buildModuleGraph(site, `${prefix}index.html`)
  return graph.order.map((path) => ({
    type: 'serve' as const,
    path: `dist/${path.slice(prefix.length)}`,
  }))
}
