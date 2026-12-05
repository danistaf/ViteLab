/**
 * Simulador de Vite: dev, build y preview como secuencias de eventos
 * que comparten estado con el árbol de archivos.
 */
import type { HmrUpdate, ProjectSnapshot, SimEvent } from '../types'
import { normalizePath, readText } from '../vfs/vfs'
import { simulateBuild, type BuildOptions } from './build'
import { buildModuleGraph } from './graph'

export type SimMode = 'dev' | 'build' | 'preview'

/** dev: el navegador pide index.html y después cada módulo según lo va importando. */
export function devRequests(vfs: ProjectSnapshot): SimEvent[] {
  const graph = buildModuleGraph(vfs)
  return [
    ...graph.order.map((path) => ({ type: 'request' as const, path })),
    ...graph.publicRefs.map((path) => ({ type: 'request' as const, path })),
  ]
}

/**
 * Qué hace Vite en dev cuando cambia un archivo:
 * - CSS importado: actualización en caliente sin recargar (se conserva el estado de la página).
 * - JS que acepta HMR (import.meta.hot.accept) o que tiene un importador que lo acepta: módulo nuevo sin recargar.
 * - Otro JS o index.html: recarga completa de la página.
 * - Archivo que la página no usa: nada.
 */
export function hmrUpdate(vfs: ProjectSnapshot, changedPath: string): HmrUpdate {
  const path = normalizePath(changedPath)
  const graph = buildModuleGraph(vfs)
  const node = graph.nodes[path]
  if (!node) return graph.publicRefs.includes(path) ? 'full-reload' : 'none'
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

/** preview: el servidor entrega dist/ (no src/): primero el HTML, después lo que enlaza. */
export function previewRequests(vfs: ProjectSnapshot): SimEvent[] {
  const distOnly: ProjectSnapshot = {}
  for (const [k, v] of Object.entries(vfs)) {
    if (k.startsWith('dist/')) distOnly[k.slice('dist/'.length)] = v
  }
  const graph = buildModuleGraph(distOnly)
  return graph.order.map((path) => ({ type: 'serve' as const, path: `dist/${path}` }))
}
