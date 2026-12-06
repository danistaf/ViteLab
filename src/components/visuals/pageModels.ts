/**
 * Modelos de las visuales de la fase 12 (includes y varias páginas). Funciones puras sobre
 * el proyecto virtual, para poder probarlas sin la interfaz.
 */
import { htmlInjectOptions, htmlPages, renderHtml, servedPage } from '../../engine/html/pages'
import { simulateBuild } from '../../engine/simulator/build'
import { configBase } from '../../engine/terminal/terminal'
import type { ProjectSnapshot } from '../../engine/types'
import { isFile, readText } from '../../engine/vfs/vfs'

/** Páginas del proyecto (los .html que entrega el servidor de desarrollo) */
export const projectPages = (vfs: ProjectSnapshot) => htmlPages(vfs)

export interface DuplicationLine {
  text: string
  /** La línea está también en todas las demás páginas */
  repeated: boolean
}

export interface PageDuplication {
  pages: { path: string; lines: DuplicationLine[]; repeated: number }[]
}

/** Lección 40: qué líneas de cada página se repiten en todas las demás */
export function pageDuplication(vfs: ProjectSnapshot): PageDuplication {
  const pages = projectPages(vfs)
  const linesOf = (p: string) => (readText(vfs, p) ?? '').split('\n').filter((l) => l.trim())
  const sets = pages.map((p) => new Set(linesOf(p).map((l) => l.trim())))
  return {
    pages: pages.map((path, i) => {
      const lines = linesOf(path).map((text) => ({
        text,
        repeated: pages.length > 1 && sets.every((s, j) => j === i || s.has(text.trim())),
      }))
      return { path, lines, repeated: lines.filter((l) => l.repeated).length }
    }),
  }
}

export interface IncludesView {
  /** vite-plugin-html-inject está instalado y activo en vite.config */
  active: boolean
  source: string
  /** Lo que recibe el navegador */
  served: string
  partials: string[]
  error?: string
}

/** Lección 41: la página tal como está escrita y como la recibe el navegador */
export function includesView(vfs: ProjectSnapshot, page: string): IncludesView {
  const rendered = renderHtml(vfs, page)
  return {
    active: htmlInjectOptions(vfs) !== null,
    source: readText(vfs, page) ?? '',
    served: rendered.error ? '' : rendered.html,
    partials: rendered.partials,
    ...(rendered.error ? { error: rendered.error } : {}),
  }
}

export interface LoadCall {
  tag: string
  src: string
  args: [string, string][]
  /** El HTML que pone el plugin en su lugar */
  output: string
  error?: string
}

const LOAD_TAG = /<load((?:\s{1,}([a-z0-9_-]+|)="[^"]*")+)\s*\/>/gis
const LOAD_ATTR = /([a-z0-9_-]+|)="([^"]*)"/gis

/** Lección 42: cada <load /> de la página, con sus argumentos y su resultado */
export function loadCalls(vfs: ProjectSnapshot, page: string): LoadCall[] {
  const source = readText(vfs, page) ?? ''
  return [...source.matchAll(LOAD_TAG)].map(([tag, attrs]) => {
    const all = [...attrs!.trim().matchAll(LOAD_ATTR)].map(
      ([, n, v]) => [n || 'src', v!] as [string, string],
    )
    // El include solo, en una página aparte en la misma carpeta, con el plugin activo
    const probe = page.replace(/[^/]*$/, '__load__.html')
    const rendered = renderHtml({ ...vfs, [probe]: { kind: 'text', content: tag } }, probe)
    return {
      tag,
      src: all.find(([n]) => n === 'src')?.[1] ?? '',
      args: all.filter(([n]) => n !== 'src'),
      output: rendered.error ? '' : rendered.html,
      ...(rendered.error ? { error: rendered.error } : {}),
    }
  })
}

export interface BuiltPage {
  path: string
  /** Ruta en dist/, o null si vite build no la construye */
  dist: string | null
  /** Archivos que enlaza la página construida (JS de entrada, JS común y CSS) */
  loads: { file: string; kind: 'script' | 'modulepreload' | 'stylesheet' }[]
}

/** Lección 43: qué páginas construye vite build y qué carga cada una */
export function pagesBuild(vfs: ProjectSnapshot): {
  ok: boolean
  error?: string
  pages: BuiltPage[]
  /** Al pasar de la primera página a otra: lo nuevo y lo que ya está en la caché */
  navigation: { from: string; to: string; download: string[]; cached: string[] } | null
} {
  const build = simulateBuild(vfs, { base: configBase(vfs) })
  if (!build.ok) return { ok: false, error: build.errors.join('\n'), pages: [], navigation: null }
  const pages = projectPages(vfs).map((path): BuiltPage => {
    const html = readText(build.dist, `dist/${path}`)
    if (html === undefined) return { path, dist: null, loads: [] }
    const loads: BuiltPage['loads'] = []
    for (const m of html.matchAll(/<script type="module" crossorigin src="([^"]+)"/g)) {
      loads.push({ file: m[1]!, kind: 'script' })
    }
    for (const m of html.matchAll(
      /<link rel="(modulepreload|stylesheet)" crossorigin href="([^"]+)"/g,
    )) {
      loads.push({ file: m[2]!, kind: m[1] as 'modulepreload' | 'stylesheet' })
    }
    return { path, dist: `dist/${path}`, loads }
  })
  const built = pages.filter((p) => p.dist)
  const [first, second] = built
  const navigation =
    first && second
      ? {
          from: first.path,
          to: second.path,
          download: [
            second.path,
            ...second.loads
              .map((l) => l.file)
              .filter((f) => !first.loads.some((x) => x.file === f)),
          ],
          cached: second.loads
            .map((l) => l.file)
            .filter((f) => first.loads.some((x) => x.file === f)),
        }
      : null
  return { ok: true, pages, navigation }
}

export type PagesAnswer = { status: 200 | 301 | 404; file: string | null; note?: string }

export interface UrlRow {
  url: string
  preview: { file: string; fallback: boolean }
  pages: PagesAnswer
}

/**
 * Lección 44: qué responde cada URL en vite preview y en GitHub Pages, según dist/.
 * GitHub Pages solo sirve archivos (no admite reglas de reescritura); lo de las URL sin
 * extensión y sin barra final es su comportamiento habitual, no está documentado.
 */
export function urlTable(vfs: ProjectSnapshot): UrlRow[] | null {
  const build = simulateBuild(vfs, { base: configBase(vfs) })
  if (!build.ok) return null
  const base = configBase(vfs)
  const prefix = base === './' ? '/' : base
  const files = new Set(
    Object.keys(build.dist)
      .filter((p) => p.endsWith('.html'))
      .map((p) => p.slice('dist/'.length)),
  )
  const exists = (p: string) => files.has(p)
  const routes = new Set<string>()
  for (const page of projectPages(vfs)) {
    const name = page.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')
    if (name === '') continue
    if (page.endsWith('/index.html')) {
      routes.add(name)
      routes.add(name.replace(/\/$/, ''))
    } else {
      routes.add(page)
      routes.add(name)
    }
  }
  const pagesAnswer = (route: string): PagesAnswer => {
    if (exists(route)) return { status: 200, file: route }
    if (route.endsWith('/') && exists(`${route}index.html`)) {
      return { status: 200, file: `${route}index.html` }
    }
    if (!route.endsWith('/') && exists(`${route}/index.html`)) {
      return { status: 301, file: `${route}/index.html`, note: `redirige a ${prefix}${route}/` }
    }
    if (!/\.\w+$/.test(route) && exists(`${route}.html`)) {
      return { status: 200, file: `${route}.html`, note: 'sin extensión: no documentado' }
    }
    return {
      status: 404,
      file: isFile(build.dist, 'dist/404.html') ? '404.html' : null,
    }
  }
  return [''].concat([...routes]).map((route) => {
    const served = servedPage(exists, route)
    return {
      url: `${prefix}${route}`,
      preview: { file: served.path, fallback: served.fallback && route !== '' },
      pages: pagesAnswer(route),
    }
  })
}

export interface NavLink {
  href: string
  text: string
  current: string | null
}

/** Lección 45: el menú de cada página tal como lo recibe el navegador */
export function navByPage(vfs: ProjectSnapshot): { page: string; links: NavLink[] }[] {
  return projectPages(vfs).map((page) => {
    const html = renderHtml(vfs, page).html
    const nav = /<nav\b[^>]*class="menu"[^>]*>([\s\S]*?)<\/nav>/i.exec(html)?.[1] ?? ''
    const links = [...nav.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map(([, attrs, text]) => ({
      href: /\bhref="([^"]*)"/.exec(attrs!)?.[1] ?? '',
      text: text!.trim(),
      current: /\baria-current="([^"]*)"/.exec(attrs!)?.[1] ?? null,
    }))
    return { page, links }
  })
}
