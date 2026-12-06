/**
 * Documento HTML para la vista previa simulada (iframe con sandbox).
 * No ejecuta Vite: une el HTML, incrusta el CSS alcanzable y convierte cada módulo JS
 * en una URL data: para que el navegador del iframe pueda ejecutarlo.
 * Las imágenes son marcadores (el proyecto virtual solo guarda su peso y formato), salvo
 * las del curso, que tienen una versión real incrustada (src/content/previewImages.ts).
 */
import { PREVIEW_IMAGES } from '../../content/previewImages'
import type { FileEntry, ProjectSnapshot } from '../types'
import { basename, entrySize, isFile, normalizePath, readText } from '../vfs/vfs'
import { processCssModule } from '../css/pipeline'
import { devEnvPrelude, viteEnv } from '../js/bundle'
import { distSite } from '../simulator/build'
import { buildModuleGraph, resolveSpecifier } from '../simulator/graph'
import { configBase } from '../terminal/terminal'

export interface PreviewDocument {
  html: string
  /** Avisos para mostrar junto a la vista previa */
  notes: string[]
}

export function placeholderImage(path: string, entry: FileEntry | undefined): string {
  if (entry?.kind === 'text' && path.endsWith('.svg')) {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(entry.content)}`
  }
  // Las imágenes del curso tienen una versión real dentro de la app
  if (entry?.kind === 'image' && entry.preview && PREVIEW_IMAGES[entry.preview]) {
    return PREVIEW_IMAGES[entry.preview]!
  }
  const label = `${basename(path)} · ${(entrySize(entry) / 1000).toFixed(1)} kB`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200"><rect width="320" height="200" rx="12" fill="#d8d4ea"/><path d="M60 150l60-60 40 40 30-30 70 50z" fill="#9b93c9"/><circle cx="235" cy="65" r="18" fill="#ffd166"/><text x="160" y="185" font-family="sans-serif" font-size="14" text-anchor="middle" fill="#1d1b3a">${escapeXml(label)}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function escapeXml(s: string): string {
  return s.replace(
    /[<>&"]/g,
    (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]!,
  )
}

/** Busca un recurso: primero en el proyecto, después en public/ si la ruta es absoluta. */
function locate(vfs: ProjectSnapshot, from: string, spec: string): string | null {
  const resolved = resolveSpecifier(from, spec)
  if (resolved === null) return null
  if (isFile(vfs, resolved)) return resolved
  if (spec.startsWith('/') && isFile(vfs, `public/${resolved}`)) return `public/${resolved}`
  return null
}

const IMAGE = /\.(png|jpe?g|gif|webp|avif|svg|ico)$/i

/**
 * @param mode dev: renderiza el código fuente. preview: usa dist/index.html y el CSS de dist/
 *   (el JS de dist/ es una simulación, así que se ejecutan los módulos de origen).
 */
export function previewDocument(vfs: ProjectSnapshot, mode: 'dev' | 'preview'): PreviewDocument {
  const notes: string[] = []
  const htmlPath = mode === 'preview' ? 'dist/index.html' : 'index.html'
  const source = readText(vfs, htmlPath)
  if (source === undefined) {
    return {
      html: '',
      notes: [mode === 'preview' ? 'No hay dist/index.html.' : 'No hay index.html.'],
    }
  }

  // Para preview, dist/ actúa como raíz (con public/ ya copiado dentro), bajo la base si la hay
  const { site, entry } = servedSite(vfs, mode)
  const graph = buildModuleGraph(site, entry)
  const devGraph = mode === 'preview' ? buildModuleGraph(vfs) : graph

  const imageUrl = (from: string, spec: string): string | null => {
    const found = locate(site, from, spec)
    return found && IMAGE.test(found) ? placeholderImage(found, site[found]) : null
  }

  const css = previewCss(vfs, mode)

  const base = configBase(vfs)
  const envPrelude =
    mode === 'dev'
      ? devEnvPrelude(base)
      : `import.meta.env = ${JSON.stringify(viteEnv('production', base))};`

  // Módulos JS → URLs data:, de las hojas hacia la raíz
  const moduleUrls = new Map<string, string>()
  const toModuleUrl = (path: string, stack: Set<string>): string => {
    const cached = moduleUrls.get(path)
    if (cached) return cached
    if (stack.has(path)) return 'data:text/javascript,'
    const next = new Set(stack).add(path)
    let code = readText(vfs, path) ?? ''
    code = code.replace(
      /\bimport\s+(?:([\w$]+)\s+from\s+)?["']([^"']+)["'];?/g,
      (all, binding: string | undefined, spec: string) => {
        const target = locate(vfs, path, spec)
        if (!target) return all
        if (/\.(css|scss|sass)$/.test(target)) return ''
        if (IMAGE.test(target)) {
          return binding
            ? `const ${binding} = ${JSON.stringify(placeholderImage(target, vfs[target]))};`
            : ''
        }
        return all.replace(spec, toModuleUrl(target, next))
      },
    )
    code = code.replace(/\bimport\(\s*["']([^"']+)["']\s*\)/g, (all, spec: string) => {
      const target = locate(vfs, path, spec)
      return target && /\.m?js$/.test(target)
        ? `import(${JSON.stringify(toModuleUrl(target, next))})`
        : all
    })
    code = code.replace(/\bfrom\s+["']([^"']+)["']/g, (all, spec: string) => {
      const target = locate(vfs, path, spec)
      return target && /\.m?js$/.test(target)
        ? `from ${JSON.stringify(toModuleUrl(target, next))}`
        : all
    })
    code = code.replace(
      /\bnew\s+URL\(\s*["']([^"']+)["']\s*,\s*import\.meta\.url\s*\)/g,
      (all, spec: string) => {
        const target = locate(vfs, path, spec)
        return target ? `new URL(${JSON.stringify(placeholderImage(target, vfs[target]))})` : all
      },
    )
    // Como Vite: import.meta.env con los valores del modo (en preview, los del build)
    if (/\bimport\.meta\.env\b/.test(code)) code = `${envPrelude}${code}`
    const url = `data:text/javascript;charset=utf-8,${encodeURIComponent(code)}`
    moduleUrls.set(path, url)
    return url
  }

  // Scripts de entrada: en preview, los de dist/ se sustituyen por los módulos de origen
  const entryScripts = devGraph.nodes['index.html']?.imports.filter((p) => /\.m?js$/.test(p)) ?? []
  const scripts = entryScripts
    .map((p) => `<script type="module" src="${toModuleUrl(p, new Set())}"></script>`)
    .join('\n')

  let html = source
    .replace(/<script\b[^>]*\btype=["']module["'][^>]*><\/script>/gi, '')
    .replace(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi, '')
    .replace(
      /(<(?:img|source)\b[^>]*\bsrc=["'])([^"']+)(["'])/gi,
      (all, a: string, spec: string, b: string) => {
        const url = imageUrl(entry, spec)
        return url ? `${a}${url}${b}` : all
      },
    )

  const head = `<style id="${CSS_STYLE_ID}">${css}</style><script>${HMR_LISTENER};${HASH_LINKS}</script>`
  html = /<\/head>/i.test(html) ? html.replace(/<\/head>/i, `${head}</head>`) : head + html
  html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, `${scripts}</body>`) : html + scripts

  if (mode === 'dev') {
    for (const p of graph.order.filter((x) => graph.nodes[x]?.kind === 'css')) {
      const error = processCssModule(vfs, p).error
      if (error) notes.push(error.replace(/\n/g, ' · '))
    }
  }
  if (graph.broken.length > 0) {
    const list = graph.broken
      .map(
        (b) => `${b.specifier} (en ${mode === 'preview' ? 'dist/' : ''}${normalizePath(b.from)})`,
      )
      .join(', ')
    notes.push(`404 · El servidor no encuentra: ${list}`)
  }
  return { html, notes }
}

export const CSS_STYLE_ID = '__vite_explorer_css'
export const CSS_MESSAGE = 'vite-explorer:css'

/** Escucha las actualizaciones de CSS (HMR simulado) sin recargar la página. */
const HMR_LISTENER = `addEventListener('message',function(e){if(e.data&&e.data.type==='${CSS_MESSAGE}'){var s=document.getElementById('${CSS_STYLE_ID}');if(s)s.textContent=e.data.css}})`

/**
 * En un iframe con srcdoc, un enlace a #ancla navegaría a la URL de la aplicación y dejaría
 * la vista previa en blanco: se convierte en un desplazamiento dentro de la página.
 */
const HASH_LINKS = `document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();var t=document.getElementById(a.getAttribute('href').slice(1));if(t)t.scrollIntoView()})`

/** CSS alcanzable desde index.html, en orden, con sus url() resueltas. */
export function previewCss(vfs: ProjectSnapshot, mode: 'dev' | 'preview'): string {
  const { site: root, entry } = servedSite(vfs, mode)
  const graph = buildModuleGraph(root, entry)
  return graph.order
    .filter((p) => graph.nodes[p]?.kind === 'css')
    .map((p) =>
      (mode === 'dev' ? processCssModule(root, p).css : (readText(root, p) ?? '')).replace(
        /url\(\s*["']?([^"')]+?)["']?\s*\)/g,
        (all, spec: string) => {
          const found = locate(root, p, spec)
          return found && IMAGE.test(found) ? `url("${placeholderImage(found, root[found])}")` : all
        },
      ),
    )
    .join('\n')
}

/** Lo que sirve el servidor: el proyecto en dev; dist/ (bajo la base de vite.config) en preview */
function servedSite(
  vfs: ProjectSnapshot,
  mode: 'dev' | 'preview',
): { site: ProjectSnapshot; entry: string } {
  if (mode === 'dev') return { site: vfs, entry: 'index.html' }
  const base = configBase(vfs)
  const prefix = base === '/' || base === './' ? '' : base.replace(/^\/|\/$/g, '') + '/'
  return { site: distSite(vfs, base), entry: `${prefix}index.html` }
}
