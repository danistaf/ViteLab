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
import { loadEnv } from '../config/env'
import { configAliases } from '../config/viteConfig'
import { devEnvPrelude, viteEnv } from '../js/bundle'
import { devUnresolvedMessage, distSite } from '../simulator/build'
import { buildModuleGraph, isBareSpecifier, resolveSpecifier } from '../simulator/graph'
import { configBase } from '../terminal/terminal'
import { htmlPages, renderHtml, servedPage } from '../html/pages'

export interface PreviewDocument {
  html: string
  /** Avisos para mostrar junto a la vista previa */
  notes: string[]
  /** Página que entrega el servidor (index.html, servicios.html…) */
  page: string
  /** La ruta pedida no existe y el servidor responde con index.html */
  fallback: boolean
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
  const resolved = resolveSpecifier(from, spec, configAliases(vfs))
  if (resolved === null) return null
  if (isFile(vfs, resolved)) return resolved
  if (spec.startsWith('/') && isFile(vfs, `public/${resolved}`)) return `public/${resolved}`
  return null
}

const IMAGE = /\.(png|jpe?g|gif|webp|avif|svg|ico)$/i

/** Qué página entrega el servidor para una ruta de la URL (con la base, p. ej. /mi-web/servicios.html) */
export function resolvePreviewPage(
  vfs: ProjectSnapshot,
  mode: 'dev' | 'preview',
  pathname: string,
  envMode?: string,
): { page: string; fallback: boolean; outsideBase: boolean } {
  const base = serverBase(vfs, mode, envMode)
  const prefix = base === './' ? '/' : base
  const outsideBase = !`${pathname}/`.startsWith(prefix)
  const route = outsideBase ? '' : pathname.slice(prefix.length)
  const pages = new Set(htmlPages(vfs))
  const exists = (p: string) =>
    mode === 'dev' ? pages.has(p) : isFile(vfs, `dist/${p}`) && p.endsWith('.html')
  const served = servedPage(exists, route)
  return { page: served.path, fallback: served.fallback && route !== '', outsideBase }
}

/**
 * @param mode dev: renderiza el código fuente. preview: usa el HTML y el CSS de dist/
 *   (el JS de dist/ es una simulación, así que se ejecutan los módulos de origen).
 * @param pathname ruta pedida, con la base (por defecto, la página principal)
 * @param envMode modo de Vite (--mode): development en dev y production en preview si no se indica
 */
export function previewDocument(
  vfs: ProjectSnapshot,
  mode: 'dev' | 'preview',
  pathname?: string,
  envMode?: string,
): PreviewDocument {
  const notes: string[] = []
  const viteMode = envMode ?? (mode === 'dev' ? 'development' : 'production')
  const base = serverBase(vfs, mode, viteMode)
  const resolved = resolvePreviewPage(vfs, mode, pathname ?? (base === './' ? '/' : base), viteMode)
  const page = resolved.page
  const fallback = resolved.fallback
  const htmlPath = mode === 'preview' ? `dist/${page}` : page
  const rendered =
    mode === 'dev'
      ? renderHtml(vfs, page, viteMode, false)
      : { html: readText(vfs, htmlPath) ?? '', partials: [] }
  if (!isFile(vfs, htmlPath)) {
    return {
      html: '',
      notes: [mode === 'preview' ? `No hay ${htmlPath}.` : `No hay ${htmlPath}.`],
      page,
      fallback,
    }
  }
  if ('error' in rendered && rendered.error) {
    // Como Vite: error 500 con la capa de error encima de la página
    return {
      html: errorOverlay('vite-plugin-html-inject', rendered.error),
      notes: [`500 · ${rendered.error}`],
      page,
      fallback,
    }
  }
  const source = rendered.html
  if (resolved.outsideBase && pathname) {
    notes.push(`${pathname} está fuera de la base ${base}: el servidor no lo encuentra.`)
  } else if (fallback) {
    notes.push(
      mode === 'dev'
        ? `${pathname} no existe en el proyecto: el servidor de desarrollo responde con index.html.`
        : `${pathname} no está en dist/: vite preview responde con index.html. En GitHub Pages sería un error 404.`,
    )
  }

  // Para preview, dist/ actúa como raíz (con public/ ya copiado dentro), bajo la base si la hay
  const { site, entry } = servedSite(vfs, mode, page, viteMode)
  const graph = buildModuleGraph(site, entry)
  const devGraph = mode === 'preview' ? buildModuleGraph(vfs, page) : graph

  const imageUrl = (from: string, spec: string): string | null => {
    const found = locate(site, from, spec)
    return found && IMAGE.test(found) ? placeholderImage(found, site[found]) : null
  }

  // Un import sin ruta que no se resuelve (alias que falta…): error 500 de vite:import-analysis
  const bare =
    mode === 'dev'
      ? graph.broken.find((b) => b.resolved === b.specifier && isBareSpecifier(b.specifier))
      : undefined
  if (bare) {
    const message = devUnresolvedMessage(bare)
    return {
      html: errorOverlay('vite:import-analysis', message),
      notes: [`500 · [vite] Internal server error: ${message}`],
      page,
      fallback,
    }
  }

  const css = previewCss(vfs, mode, page, viteMode)

  const vars = loadEnv(vfs, viteMode).exposed
  const envPrelude =
    mode === 'dev'
      ? devEnvPrelude(base, vars, viteMode)
      : `import.meta.env = ${JSON.stringify(viteEnv(viteMode, base, vars, false))};`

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
  const entryScripts = devGraph.nodes[page]?.imports.filter((p) => /\.m?js$/.test(p)) ?? []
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

  const head = `<style id="${CSS_STYLE_ID}">${css}</style><script>${HMR_LISTENER};${HASH_LINKS};${PAGE_LINKS}</script>`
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
  return { html, notes, page, fallback }
}

function errorOverlay(plugin: string, message: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="UTF-8"><title>Error</title><style>body{margin:0;background:rgba(0,0,0,.66);font-family:ui-monospace,monospace;color:#d8d8d8}.w{margin:2rem auto;max-width:56rem;padding:1.5rem 2rem;background:#181818;border-top:8px solid #ff5555;border-radius:6px}.m{color:#ff5555;font-weight:600;white-space:pre-wrap}.p{color:#cfa4ff}</style></head><body><div class="w"><p class="p">[plugin:${escapeXml(plugin)}]</p><p class="m">${escapeXml(message)}</p><p>Internal Server Error (500)</p></div></body></html>`
}

export const CSS_STYLE_ID = '__vite_explorer_css'
export const CSS_MESSAGE = 'vite-explorer:css'
export const NAVIGATE_MESSAGE = 'vite-explorer:navigate'

/** Escucha las actualizaciones de CSS (HMR simulado) sin recargar la página. */
const HMR_LISTENER = `addEventListener('message',function(e){if(e.data&&e.data.type==='${CSS_MESSAGE}'){var s=document.getElementById('${CSS_STYLE_ID}');if(s)s.textContent=e.data.css}})`

/**
 * En un iframe con srcdoc, un enlace a #ancla navegaría a la URL de la aplicación y dejaría
 * la vista previa en blanco: se convierte en un desplazamiento dentro de la página.
 */
const HASH_LINKS = `document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();var t=document.getElementById(a.getAttribute('href').slice(1));if(t)t.scrollIntoView()})`

/**
 * Un enlace a otra página del sitio navegaría el iframe fuera de la vista previa: se avisa a
 * la aplicación, que pide la página nueva al servidor simulado.
 */
const PAGE_LINKS = `document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented)return;var h=a.getAttribute('href');if(!h||h.charAt(0)==='#'||/^([a-z]+:|\\/\\/)/i.test(h))return;e.preventDefault();parent.postMessage({type:'${NAVIGATE_MESSAGE}',href:h},'*')})`

/** CSS alcanzable desde la página, en orden, con sus url() resueltas. */
export function previewCss(
  vfs: ProjectSnapshot,
  mode: 'dev' | 'preview',
  page = 'index.html',
  envMode?: string,
): string {
  const { site: root, entry } = servedSite(vfs, mode, page, envMode)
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
  page: string,
  envMode?: string,
): { site: ProjectSnapshot; entry: string } {
  if (mode === 'dev') return { site: vfs, entry: page }
  const base = serverBase(vfs, mode, envMode)
  const prefix = base === '/' || base === './' ? '' : base.replace(/^\/|\/$/g, '') + '/'
  return { site: distSite(vfs, base), entry: `${prefix}${page}` }
}

/** La base con la que sirve el servidor: la de dev (command serve) o la del build (preview) */
export function serverBase(
  vfs: ProjectSnapshot,
  mode: 'dev' | 'preview',
  envMode?: string,
): string {
  return mode === 'dev' ? configBase(vfs, 'serve', envMode) : configBase(vfs, 'build', envMode)
}
