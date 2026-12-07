/**
 * Caché del navegador con los archivos de dist/ servidos por GitHub Pages.
 *
 * Cabeceras reales de GitHub Pages (curl a pages.github.com, 7 dic 2026):
 * - Cache-Control: max-age=600 en todo (HTML, CSS, JS, imágenes); no se puede cambiar.
 * - ETag y Last-Modified; una petición con If-None-Match vigente recibe 304 Not Modified.
 * - Content-Encoding: gzip si el navegador lo acepta; con solo Accept-Encoding: br no comprime.
 * `vite preview` responde con Cache-Control: no-cache y sin comprimir (capturado).
 *
 * El modelo de visitas es una simplificación con esas reglas: dentro de los 10 minutos el
 * navegador usa su copia sin preguntar; después pregunta con el ETag y recibe 304 si el archivo
 * no ha cambiado; un archivo con otro nombre es una URL nueva y se descarga entero.
 */
import { entrySize } from '../vfs/vfs'
import type { ProjectSnapshot } from '../types'

export const PAGES_MAX_AGE = 600

/** Nombre con hash de Vite: nombre-XXXXXXXX.ext en assets/ */
export const HASHED = /(^|\/)assets\/[^/]+-[\w-]{8}\.\w+$/

export type Visit = 'first' | 'soon' | 'later' | 'deploy'

export interface CachedRequest {
  path: string
  bytes: number
  hashed: boolean
  /** download: 200 con el archivo; cache: sin petición; revalidate: 304 */
  result: 'download' | 'cache' | 'revalidate'
}

/**
 * Archivos que pide la página por su HTML: ella misma, el CSS, el JS de entrada, los fragmentos
 * precargados (modulepreload), el favicon y las imágenes del HTML. Las imágenes que añade el
 * JavaScript (la portada) no se cuentan.
 */
export function pageRequests(dist: ProjectSnapshot, page = 'dist/index.html'): string[] {
  const html = dist[page]
  if (!html || html.kind !== 'text') return []
  const files = [page]
  // Recursos (link, script, img); los enlaces <a> son otras páginas, no se cargan
  const tags = html.content.match(/<(?:link|script|img)\b[^>]*>/gi) ?? []
  for (const m of tags.flatMap((t) => [...t.matchAll(/\b(?:href|src)=["']([^"'#?]+)["']/g)])) {
    const ref = m[1]!.replace(/^\.?\//, '')
    const candidates = [ref, ref.split('/').slice(1).join('/')]
    const path = candidates.map((c) => `dist/${c}`).find((c) => dist[c] && dist[c]!.kind !== 'dir')
    if (path && !files.includes(path)) files.push(path)
  }
  return files
}

/**
 * Qué pasa con cada archivo en una visita. Para deploy, `changed` son los archivos de la
 * versión anterior que siguen existiendo con el mismo nombre pero otro contenido (el HTML).
 */
export function visit(
  dist: ProjectSnapshot,
  kind: Visit,
  previous?: ProjectSnapshot,
  page = 'dist/index.html',
): CachedRequest[] {
  return pageRequests(dist, page).map((path) => {
    const entry = dist[path]
    const bytes = entrySize(entry)
    const hashed = HASHED.test(path)
    let result: CachedRequest['result']
    if (kind === 'first') result = 'download'
    else if (kind === 'soon') result = 'cache'
    else if (kind === 'later') result = 'revalidate'
    else {
      const before = previous?.[path]
      if (!before) result = 'download'
      else if (JSON.stringify(before) === JSON.stringify(entry)) result = 'revalidate'
      else result = 'download'
    }
    return { path, bytes, hashed, result }
  })
}

export const transferred = (requests: CachedRequest[]) =>
  requests.filter((r) => r.result === 'download').reduce((s, r) => s + r.bytes, 0)
