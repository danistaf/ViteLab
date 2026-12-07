/**
 * Páginas HTML del proyecto: includes con vite-plugin-html-inject y varias páginas con `input`.
 *
 * - Vite no trae includes. vite-plugin-html-inject 1.2.0 sustituye cada
 *   <load src="ruta" /> por el contenido del archivo, tal cual (sin volver a sangrarlo),
 *   y cambia {=$nombre} por el valor del atributo nombre="…". Una ruta que empieza por "."
 *   es relativa al archivo que la incluye; si no, a la raíz del proyecto.
 * - Antes, como Vite, cambia %BASE_URL%, %MODE%… por sus valores.
 * - `vite build` solo construye index.html salvo que vite.config indique otras páginas
 *   en `input`. En dev, el servidor entrega cualquier .html del proyecto.
 * Reproduce el código del plugin y builds reales de Vite 8.4.1 (6 dic 2026).
 */
import { configBaseFor } from '../config/viteConfig'
import { loadEnv } from '../config/env'
import type { ProjectSnapshot } from '../types'
import { dirname, isDir, isFile, normalizePath, readText } from '../vfs/vfs'

export const INJECT_PACKAGE = 'vite-plugin-html-inject'

function configText(vfs: ProjectSnapshot): string {
  return readText(vfs, 'vite.config.js') ?? readText(vfs, 'vite.config.ts') ?? ''
}

function withoutImports(code: string): string {
  return code.replace(/^\s*import\s.*$/gm, '')
}

export interface InjectOptions {
  /** Opción replace.undefined: valor para los {=$nombre} que la página no da */
  replaceUndefined?: string
}

/** Opciones de vite-plugin-html-inject si vite.config lo importa, lo usa y está instalado */
export function htmlInjectOptions(vfs: ProjectSnapshot): InjectOptions | null {
  const config = configText(vfs)
  const name = new RegExp(
    `^\\s*import\\s+([\\w$]+)\\s+from\\s+["']${INJECT_PACKAGE}["']`,
    'm',
  ).exec(config)?.[1]
  if (!name || !isDir(vfs, `node_modules/${INJECT_PACKAGE}`)) return null
  const body = withoutImports(config)
  const call = new RegExp(`\\b${name.replace('$', '\\$')}\\s*\\(([^)]*)\\)`).exec(body)
  if (!call) return null
  const undef = /\bundefined\s*:\s*(["'`])([^"'`]*)\1/.exec(call[1] ?? '')?.[2]
  return undef === undefined ? {} : { replaceUndefined: undef }
}

export type HtmlMode = 'development' | 'production' | (string & {})

/**
 * Como Vite: %BASE_URL%, %MODE%, %DEV%, %PROD%, %SSR% y las variables VITE_ del modo en el
 * HTML. build: es un build (por defecto, cualquier modo que no sea development).
 */
export function replaceHtmlEnv(
  html: string,
  vfs: ProjectSnapshot,
  mode: HtmlMode,
  build = mode !== 'development',
): string {
  const env: Record<string, string> = {
    ...loadEnv(vfs, mode).exposed,
    BASE_URL: configBaseFor(vfs, { command: build ? 'build' : 'serve', mode }),
    MODE: mode,
    DEV: String(!build),
    PROD: String(build),
    SSR: 'false',
  }
  return html.replace(/%(\S+?)%/g, (text, key: string) => env[key] ?? text)
}

export interface RenderedHtml {
  html: string
  /** Archivos incluidos (para recargar la página si cambian) */
  partials: string[]
  /** Error del plugin (falta un archivo incluido) */
  error?: string
}

const ATTR_NAME = '[a-z0-9_-]+'
const TAG = new RegExp(`<load((?:\\s{1,}(${ATTR_NAME}|)="[^"]*")+)\\s*/>`, 'gsi')
const ATTR = new RegExp(`(${ATTR_NAME}|)="([^"]*)"`, 'gsi')
const PLACEHOLDER = new RegExp(`{=\\$${ATTR_NAME}}`, 'gsi')
const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Mensaje real del plugin cuando no encuentra un archivo (la ruta absoluta se abrevia) */
export function injectMissingMessage(path: string): string {
  return `injectHTML: ENOENT: no such file or directory, open '…/${path}'`
}

/**
 * HTML de una página tal como lo recibe el navegador (dev) o el build: variables de
 * entorno y, si vite-plugin-html-inject está activo, los <load /> sustituidos.
 */
export function renderHtml(
  vfs: ProjectSnapshot,
  path: string,
  mode: HtmlMode = 'development',
  build = mode !== 'development',
): RenderedHtml {
  const source = readText(vfs, path)
  if (source === undefined) return { html: '', partials: [], error: `No existe ${path}` }
  const options = htmlInjectOptions(vfs)
  if (!options) return { html: replaceHtmlEnv(source, vfs, mode, build), partials: [] }
  const partials: string[] = []
  const render = (code: string, from: string, depth: number): string => {
    code = replaceHtmlEnv(code, vfs, mode, build)
    if (depth > 20) throw new Error('injectHTML: demasiados includes anidados')
    for (const match of [...code.matchAll(TAG)]) {
      const [tag, rawAttrs] = match
      const attrs = new Map<string, string>()
      for (const [, name, value] of rawAttrs!.trim().matchAll(ATTR))
        attrs.set(name || 'src', value!)
      const url = attrs.get('src')
      if (url === undefined)
        throw new Error(`injectHTML: Source attribute 'src' missing in\r\n${tag}`)
      let file = url.startsWith('.') ? normalizePath(`${dirname(from)}/${url}`) : normalizePath(url)
      if (!/\.html?$/.test(file)) {
        const index = ['html', 'htm'].map((e) => `${file}/index.${e}`).find((p) => isFile(vfs, p))
        if (index) file = index
      }
      if (!partials.includes(file)) partials.push(file)
      let data = readText(vfs, file)
      if (data === undefined) throw new Error(injectMissingMessage(file))
      for (const [name, value] of attrs) {
        data = data.replace(new RegExp(`{=\\$${escapeRegExp(name)}}`, 'gs'), value)
      }
      if (options.replaceUndefined !== undefined) {
        data = data.replace(PLACEHOLDER, options.replaceUndefined)
      }
      // Como el plugin: String.replace con texto (solo la primera aparición)
      code = code.replace(tag, render(data, file, depth + 1))
    }
    return code
  }
  try {
    return { html: render(source, path, 0), partials }
  } catch (e) {
    return { html: source, partials, error: (e as Error).message }
  }
}

export interface PageInput {
  /** Nombre del fragmento de entrada: la clave del objeto o el nombre del archivo */
  name: string
  path: string
}

/** Ruta de un argumento de input: 'x.html', resolve(import.meta.dirname, 'x.html')… */
function inputPath(expr: string): string | null {
  const literal = /^(["'`])([^"'`]+)\1$/.exec(expr.trim())
  if (literal) return normalizePath(literal[2]!.replace(/^\.\//, ''))
  const call = /^(?:resolve|join|path\.resolve|path\.join)\s*\(([\s\S]*)\)$/.exec(expr.trim())
  if (!call) return null
  const parts = [...call[1]!.matchAll(/(["'`])([^"'`]+)\1/g)].map((m) => m[2]!)
  return parts.length > 0 ? normalizePath(parts.join('/').replace(/^\.\//, '')) : null
}

const fileName = (p: string) =>
  p
    .split('/')
    .pop()!
    .replace(/\.[^.]+$/, '')

/** Divide por comas de primer nivel */
function splitTopLevel(s: string): string[] {
  const out: string[] = []
  let depth = 0
  let quote = ''
  let cur = ''
  for (const c of s) {
    if (quote) {
      if (c === quote) quote = ''
    } else if (c === '"' || c === "'" || c === '`') quote = c
    else if ('([{'.includes(c)) depth++
    else if (')]}'.includes(c)) depth--
    else if (c === ',' && depth === 0) {
      out.push(cur)
      cur = ''
      continue
    }
    cur += c
  }
  if (cur.trim()) out.push(cur)
  return out.map((x) => x.trim()).filter(Boolean)
}

/** Texto del valor de `input:` en vite.config (opción de nivel superior o rolldownOptions) */
function inputExpression(config: string): string | null {
  const m = /\binput\s*:\s*/.exec(withoutImports(config))
  if (!m) return null
  const text = withoutImports(config)
  let i = m.index + m[0].length
  const open = text[i]
  if (open === '"' || open === "'" || open === '`') {
    const end = text.indexOf(open, i + 1)
    return end === -1 ? null : text.slice(i, end + 1)
  }
  if (open !== '[' && open !== '{') return null
  const close = open === '[' ? ']' : '}'
  let depth = 0
  const start = i
  for (; i < text.length; i++) {
    if (text[i] === open) depth++
    else if (text[i] === close && --depth === 0) return text.slice(start, i + 1)
  }
  return null
}

/**
 * Páginas que construye `vite build`: las de `input` o, si no hay, solo index.html.
 * null si `input` existe pero no se entiende (la simulación no lo admite).
 */
export function buildInputs(vfs: ProjectSnapshot): PageInput[] | null {
  const expr = inputExpression(configText(vfs))
  if (expr === null) return [{ name: 'index', path: 'index.html' }]
  if (expr.startsWith('[')) {
    const paths = splitTopLevel(expr.slice(1, -1)).map(inputPath)
    if (paths.some((p) => p === null)) return null
    return (paths as string[]).map((p) => ({ name: fileName(p), path: p }))
  }
  if (expr.startsWith('{')) {
    const pages: PageInput[] = []
    for (const entry of splitTopLevel(expr.slice(1, -1))) {
      const m = /^(["']?)([\w$-]+)\1\s*:\s*([\s\S]+)$/.exec(entry)
      const path = m && inputPath(m[3]!)
      if (!m || !path) return null
      pages.push({ name: m[2]!, path })
    }
    return pages
  }
  const path = inputPath(expr)
  return path ? [{ name: fileName(path), path }] : null
}

/** Páginas que el servidor de desarrollo puede entregar: todos los .html fuera de dist/ y node_modules/ */
export function htmlPages(vfs: ProjectSnapshot): string[] {
  return Object.keys(vfs)
    .filter(
      (p) =>
        p.endsWith('.html') &&
        vfs[p]!.kind === 'text' &&
        !/^(dist|node_modules|public)\//.test(p) &&
        !/(^|\/)partials?\//.test(p),
    )
    .sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b)))
}

/** Archivos que alguna página incluye con <load /> */
export function includedPartials(vfs: ProjectSnapshot): string[] {
  const all = new Set<string>()
  for (const page of htmlPages(vfs)) for (const p of renderHtml(vfs, page).partials) all.add(p)
  return [...all]
}

/**
 * Qué archivo entrega el servidor (dev o preview) para una ruta de la URL, ya sin la base.
 * Como Vite: /servicios y /servicios.html → servicios.html; /carpeta/ → carpeta/index.html;
 * si no existe, la página principal (index.html), porque el servidor es de tipo SPA.
 */
export function servedPage(
  exists: (path: string) => boolean,
  route: string,
): { path: string; fallback: boolean } {
  const clean = route.replace(/^\/+/, '').split(/[?#]/)[0]!
  const candidates = clean === '' || clean.endsWith('/') ? [`${clean}index.html`] : [clean]
  if (!/\.[a-z0-9]+$/i.test(clean) && clean !== '' && !clean.endsWith('/')) {
    candidates.splice(0, 1, `${clean}.html`)
  }
  const found = candidates.find((c) => c.endsWith('.html') && exists(c))
  return found ? { path: found, fallback: false } : { path: 'index.html', fallback: true }
}

export interface NavLink {
  href: string
  text: string
  /** Valor de aria-current, o null si el enlace no lo lleva */
  current: string | null
}

/** Enlaces del menú (<nav class="menu">) de una página, tal como los recibe el navegador */
export function pageNav(vfs: ProjectSnapshot, page: string): NavLink[] {
  const html = renderHtml(vfs, page).html
  const nav = /<nav\b[^>]*class="menu"[^>]*>([\s\S]*?)<\/nav>/i.exec(html)?.[1] ?? ''
  return [...nav.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map(([, attrs, text]) => ({
    href: /\bhref="([^"]*)"/.exec(attrs!)?.[1] ?? '',
    text: text!.trim(),
    current: /\baria-current="([^"]*)"/.exec(attrs!)?.[1] ?? null,
  }))
}
