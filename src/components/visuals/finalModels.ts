/**
 * Modelos de las visuales del proyecto final (fase 15). Funciones puras sobre el proyecto
 * virtual, para poder probarlas sin la interfaz.
 */
import { buildInputs } from '../../engine/html/pages'
import { simulateBuild } from '../../engine/simulator/build'
import { publishState } from '../../engine/terminal/git'
import { configBase } from '../../engine/terminal/terminal'
import type { ProjectSnapshot } from '../../engine/types'
import { entrySize, readText } from '../../engine/vfs/vfs'

const kb = (bytes: number) => `${(bytes / 1000).toFixed(2).replace('.', ',')} kB`
const short = (p: string) => p.split('/').pop()!

export interface AuditRow {
  file: string
  bytes: number
  gzipBytes?: number
  kind: 'html' | 'css' | 'js' | 'image' | 'public'
  /** Qué ha hecho el build con este archivo */
  what: string
}

export interface PageWeight {
  page: string
  /** Archivos que pide el HTML al abrirse (sin las imágenes que añade el JS) */
  files: string[]
  bytes: number
  /** Al llegar desde la primera página: lo que no estaba ya en la caché */
  newFiles: string[]
  newBytes: number
}

export interface BuildAudit {
  ok: boolean
  error?: string
  rows: AuditRow[]
  pages: PageWeight[]
  /** src/css/style.css frente al CSS de dist/ */
  css: { source: number; dist: number }
}

/** Lección 56: cada archivo de dist/, de dónde sale y qué ha hecho el build con él */
export function buildAudit(vfs: ProjectSnapshot): BuildAudit {
  const build = simulateBuild(vfs, { base: configBase(vfs) })
  if (!build.ok) {
    return {
      ok: false,
      error: build.errors.join('\n'),
      rows: [],
      pages: [],
      css: { source: 0, dist: 0 },
    }
  }
  const origin = Object.fromEntries(Object.entries(build.renamed).map(([src, d]) => [d, src]))
  const size = (p: string) => {
    const e = build.dist[p]
    return e ? entrySize(e) : 0
  }
  const pagesCount = (buildInputs(vfs) ?? []).length
  const describe = (path: string): Omit<AuditRow, 'file' | 'bytes' | 'gzipBytes'> => {
    const src = origin[path]
    if (path.endsWith('.html')) {
      return {
        kind: 'html',
        what: 'Página de input: includes sustituidos y enlaces con la base a los archivos con hash.',
      }
    }
    if (path.endsWith('.css')) {
      const source = entrySize(vfs['src/css/style.css'] ?? { kind: 'text', content: '' })
      return {
        kind: 'css',
        what: `style.css (${kb(source)}) minificado con Lightning CSS y nombre con hash. Lo comparten las ${pagesCount} páginas.`,
      }
    }
    if (path.endsWith('.js')) {
      const chunk = build.jsChunks.find((c) => c.path === path)
      const mods = (chunk?.modules ?? []).map(short).join(', ')
      if (chunk?.lazy) return { kind: 'js', what: `${mods}: se descarga con import() al usarlo.` }
      if (chunk?.page) {
        return { kind: 'js', what: `Entrada de ${chunk.page}: ${mods}, minificado y con hash.` }
      }
      return {
        kind: 'js',
        what: `Común a varias páginas: ${mods} y el polyfill de modulepreload. Se descarga una vez.`,
      }
    }
    const rel = path.replace(/^dist\//, '')
    const opt = build.optimizations.find((o) => o.name === rel)
    const variant = build.imageVariants.find((v) => v.files.includes(path))
    if (src?.startsWith('public/')) {
      return {
        kind: 'public',
        what:
          opt && !opt.skipped
            ? `Copiado de public/ sin hash; vite-plugin-image-optimizer lo pasa por SVGO o sharp (${kb(opt.oldBytes)} → ${kb(opt.newBytes)}).`
            : 'Copiado de public/ tal cual, sin hash.',
      }
    }
    const parts: string[] = []
    if (variant) parts.push(`Generada por vite-imagetools a partir de ${short(variant.source)}.`)
    else if (src) parts.push(`${short(src)} con nombre con hash.`)
    if (opt && !opt.skipped) {
      const pct = Math.round((1 - opt.newBytes / opt.oldBytes) * 100)
      parts.push(
        `vite-plugin-image-optimizer: ${kb(opt.oldBytes)} → ${kb(opt.newBytes)} (−${pct} %).`,
      )
    } else if (opt?.skipped) {
      parts.push('El optimizador no la mejora y deja la de imagetools.')
    }
    return { kind: path.startsWith('dist/assets/') ? 'image' : 'public', what: parts.join(' ') }
  }

  const cssSource = entrySize(vfs['src/css/style.css'] ?? { kind: 'text', content: '' })
  const cssDist = build.report
    .filter((r) => r.path.endsWith('.css'))
    .reduce((t, r) => t + r.bytes, 0)
  const listed = new Set(build.report.map((r) => r.path))
  const rows: AuditRow[] = [
    ...build.report.map((r) => ({
      file: r.path,
      bytes: r.bytes,
      gzipBytes: r.gzipBytes,
      ...describe(r.path),
    })),
    ...Object.keys(build.dist)
      .filter((p) => !listed.has(p))
      .sort()
      .map((p) => ({ file: p, bytes: size(p), ...describe(p) })),
  ]

  // Lo que pide cada página al abrirse
  const pageFiles = (html: string) => {
    const refs = [
      ...html.matchAll(/<script type="module" crossorigin src="([^"]+)"/g),
      ...html.matchAll(/<link rel="(?:modulepreload|stylesheet)" crossorigin href="([^"]+)"/g),
      ...html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g),
    ].map((m) => m[1]!)
    const base = configBase(vfs)
    return [...new Set(refs)]
      .map((r) => `dist/${r.startsWith(base) ? r.slice(base.length) : r.replace(/^\.?\//, '')}`)
      .filter((p) => build.dist[p])
  }
  const built = Object.keys(build.dist).filter(
    (p) => /^dist\/.+\.html$/.test(p) && origin[p] && !origin[p]!.startsWith('public/'),
  )
  const order = (buildInputs(vfs) ?? []).map((i) => `dist/${i.path}`)
  built.sort((a, b) => order.indexOf(a) - order.indexOf(b))
  const first = built[0] ? [built[0], ...pageFiles(readText(build.dist, built[0]) ?? '')] : []
  const pages: PageWeight[] = built.map((page) => {
    const files = [page, ...pageFiles(readText(build.dist, page) ?? '')]
    const newFiles = page === built[0] ? files : files.filter((f) => !first.includes(f))
    const sum = (fs: string[]) => fs.reduce((t, f) => t + size(f), 0)
    return {
      page: page.replace(/^dist\//, ''),
      files,
      bytes: sum(files),
      newFiles,
      newBytes: sum(newFiles),
    }
  })

  return { ok: true, rows, pages, css: { source: cssSource, dist: cssDist } }
}

export interface PublishFlow {
  hasRepo: boolean
  branch: string
  pending: string[]
  unpushed: { id: string; message: string }[]
  /** Commit de main en GitHub, el que publica el workflow */
  published: {
    id: string
    message: string
    /** El commit tiene un workflow de despliegue */
    workflow: boolean
    /** Páginas que construiría vite build con ese commit */
    pages: string[]
  } | null
  /** Páginas que construye tu carpeta ahora mismo */
  localPages: string[]
}

/** Lección 57: lo que hay en tu carpeta, en tu repositorio local y en GitHub (publicado) */
export function publishFlow(vfs: ProjectSnapshot): PublishFlow {
  const pages = (v: ProjectSnapshot) =>
    (buildInputs(v) ?? []).map((i) => i.path).filter((p) => readText(v, p) !== undefined)
  const pub = publishState(vfs)
  if (!pub) {
    return {
      hasRepo: false,
      branch: '',
      pending: [],
      unpushed: [],
      published: null,
      localPages: pages(vfs),
    }
  }
  const tree = pub.published?.tree
  return {
    hasRepo: true,
    branch: pub.branch,
    pending: pub.pending,
    unpushed: pub.unpushed,
    published:
      pub.published && tree
        ? {
            id: pub.published.id,
            message: pub.published.message,
            workflow: Object.keys(tree).some(
              (p) =>
                p.startsWith('.github/workflows/') && /npm run build/.test(readText(tree, p) ?? ''),
            ),
            pages: pages(tree),
          }
        : null,
    localPages: pages(vfs),
  }
}
