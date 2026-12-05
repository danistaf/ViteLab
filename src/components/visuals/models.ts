/**
 * Modelos puros de las visuales (sin React), para poder probarlos.
 */
import { hasDist, minifyCss, simulateBuild } from '../../engine/simulator/build'
import { buildModuleGraph, moduleKind } from '../../engine/simulator/graph'
import { contentHash } from '../../engine/simulator/hash'
import { configBase } from '../../engine/terminal/terminal'
import type { ProjectSnapshot } from '../../engine/types'
import { entrySize, snapshotsEqual } from '../../engine/vfs/vfs'

/**
 * Requisito de Vite 8 (vite.dev, consultado el 5 dic 2026): Node 20.19+ o 22.12+.
 * Las versiones posteriores a la 22 también lo cumplen.
 */
export function meetsViteRequirement(version: string): boolean {
  const [major = 0, minor = 0] = version.replace(/^v/, '').split('.').map(Number)
  if (major === 20) return minor >= 19
  if (major === 22) return minor >= 12
  return major > 22
}

export interface NetworkRow {
  name: string
  status: 200 | 404
  type: string
  bytes: number | null
}

const TYPE: Record<string, string> = {
  html: 'document',
  js: 'script',
  css: 'script (CSS)',
  asset: 'img',
}

/** Peticiones del navegador al servidor de desarrollo para el proyecto actual. */
export function devNetworkRows(vfs: ProjectSnapshot): NetworkRow[] {
  const graph = buildModuleGraph(vfs)
  if (graph.order.length === 0) return []
  const rows: NetworkRow[] = graph.order.map((path) => ({
    name: path === 'index.html' ? 'localhost (index.html)' : path,
    status: 200,
    type: TYPE[moduleKind(path)] ?? 'other',
    bytes: entrySize(vfs[path]),
  }))
  // Vite añade en dev su cliente, que mantiene la conexión del HMR
  rows.splice(1, 0, { name: '@vite/client', status: 200, type: 'script', bytes: null })
  for (const path of graph.publicRefs) {
    rows.push({
      name: path.slice('public/'.length),
      status: 200,
      type: 'img',
      bytes: entrySize(vfs[path]),
    })
  }
  for (const b of graph.broken) {
    rows.push({
      name: b.specifier.replace(/^\//, ''),
      status: 404,
      type: TYPE[moduleKind(b.resolved)] ?? 'other',
      bytes: null,
    })
  }
  return rows
}

/** Nombre que tendría en dist/ una hoja de estilos con este contenido (formato nombre-hash.ext) */
export function hashedCssName(css: string): string {
  return `index-${contentHash(minifyCss(css))}.css`
}

export type DistStatus = 'missing' | 'stale' | 'current'

/** ¿dist/ corresponde al código actual o es de un build anterior? */
export function distStatus(vfs: ProjectSnapshot): DistStatus {
  if (!hasDist(vfs)) return 'missing'
  const build = simulateBuild(vfs, { base: configBase(vfs) })
  if (!build.ok) return 'stale'
  const dist: ProjectSnapshot = {}
  for (const [k, v] of Object.entries(vfs)) if (k.startsWith('dist/')) dist[k] = v
  return snapshotsEqual(dist, build.dist) ? 'current' : 'stale'
}

/** Usuario de GitHub de ejemplo del curso */
export const PAGES_USER = 'alumno'

export interface PagesRow {
  ref: string
  url: string
  status: 200 | 404
}

/**
 * Peticiones de dist/index.html publicado en https://alumno.github.io/<repo>/.
 * Una ruta absoluta (/assets/…) se resuelve desde el dominio, fuera de la carpeta del repositorio.
 */
export function pagesRequests(vfs: ProjectSnapshot, repo: string): PagesRow[] {
  const html = vfs['dist/index.html']
  if (html?.kind !== 'text') return []
  const host = `https://${PAGES_USER}.github.io`
  const rows: PagesRow[] = []
  for (const m of html.content.matchAll(/(?:src|href)=["']([^"'#]+)["']/g)) {
    const ref = m[1]!
    if (/^(https?:|data:|mailto:)/.test(ref)) continue
    const path = ref.startsWith('/') ? ref.slice(1) : `${repo}/${ref.replace(/^\.\//, '')}`
    const inRepo = path.startsWith(`${repo}/`) ? path.slice(repo.length + 1) : null
    rows.push({
      ref,
      url: `${host}/${path}`,
      status: inRepo !== null && vfs[`dist/${inRepo}`] !== undefined ? 200 : 404,
    })
  }
  return rows
}
