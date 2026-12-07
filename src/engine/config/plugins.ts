/**
 * Plugins escritos dentro de vite.config.js (lección 33). La simulación no ejecuta el
 * archivo: busca objetos con name y hooks, y en cada hook las llamadas a console.log con
 * un texto fijo. Así puede escribir esos mensajes en el momento en que Vite llama al hook.
 *
 * Orden comprobado con Vite 8.4.1 (7 dic 2026), con un plugin que escribe en cada hook:
 * - build: config, configResolved, «vite v… building…», options, buildStart, transforming…,
 *   load/transform de cada módulo, buildEnd, «✓ N modules transformed.», renderStart,
 *   renderChunk, rendering chunks…, generateBundle, transformIndexHtml, writeBundle,
 *   computing gzip size…, informe, «✓ built in», closeBundle.
 * - dev: config, configResolved, options, configureServer y buildStart, antes de «ready in».
 * - al guardar vite.config.js con dev en marcha: «restarting server...», configResolved y
 *   configureServer del plugin nuevo, closeBundle del anterior (dos veces), buildStart del
 *   nuevo y «server restarted.».
 */
import { readText } from '../vfs/vfs'
import type { ProjectSnapshot } from '../types'

export const LOGGED_HOOKS = [
  'config',
  'configResolved',
  'configureServer',
  'buildStart',
  'buildEnd',
  'generateBundle',
  'writeBundle',
  'closeBundle',
] as const

export type LoggedHook = (typeof LOGGED_HOOKS)[number]

export interface InlinePlugin {
  name: string
  apply?: 'serve' | 'build'
  /** Hooks que tiene el plugin (aunque no escriban nada) */
  hooks: LoggedHook[]
  /** Textos de console.log de cada hook, en orden */
  logs: Partial<Record<LoggedHook, string[]>>
}

function configText(vfs: ProjectSnapshot): string {
  return readText(vfs, 'vite.config.js') ?? readText(vfs, 'vite.config.ts') ?? ''
}

/** Quita comentarios (sin tocar las cadenas de texto) */
function stripComments(code: string): string {
  return code.replace(
    /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,
    (_m, str: string | undefined) => str ?? '',
  )
}

/** Posición del cierre que empareja la llave abierta en `open` */
function matchBrace(text: string, open: number): number {
  let depth = 0
  for (let i = open; i < text.length; i++) {
    const c = text[i]
    if (c === '"' || c === "'" || c === '`') {
      i++
      while (i < text.length && text[i] !== c) i += text[i] === '\\' ? 2 : 1
      continue
    }
    if (c === '{') depth++
    else if (c === '}' && --depth === 0) return i
  }
  return -1
}

/** Llave que abre el objeto más interior que contiene la posición `at` */
function enclosingObject(text: string, at: number): number {
  let depth = 0
  for (let i = at; i >= 0; i--) {
    if (text[i] === '}') depth++
    else if (text[i] === '{') {
      if (depth === 0) return i
      depth--
    }
  }
  return -1
}

function literal(arg: string): string | null {
  const m = /^\s*(?:'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"|`((?:\\.|[^`\\$])*)`)\s*$/.exec(arg)
  if (!m) return null
  return (m[1] ?? m[2] ?? m[3] ?? '').replace(/\\(.)/g, '$1')
}

/** Plugins definidos en vite.config.js que están en la lista plugins: [...] */
export function inlinePlugins(vfs: ProjectSnapshot): InlinePlugin[] {
  const text = stripComments(configText(vfs))
  const plugins: InlinePlugin[] = []
  for (const m of text.matchAll(/\bname\s*:\s*(['"])([^'"]+)\1/g)) {
    const open = enclosingObject(text, m.index - 1)
    if (open < 0) continue
    const close = matchBrace(text, open)
    if (close < 0) continue
    const body = text.slice(open, close + 1)
    // Si el objeto lo devuelve una función, la función tiene que llamarse en plugins
    const before = text.slice(0, open)
    const fn = /function\s+([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{\s*return\s*$/.exec(before)?.[1]
    if (fn) {
      const outside = text.slice(0, before.lastIndexOf(`function ${fn}`)) + text.slice(close + 1)
      if (!new RegExp(`\\bplugins\\s*:\\s*\\[[^\\]]*\\b${fn}\\s*\\(`).test(outside)) continue
    } else if (!/\bplugins\s*:\s*\[[^\]]*$/.test(before)) continue

    const plugin: InlinePlugin = { name: m[2]!, hooks: [], logs: {} }
    const apply = /\bapply\s*:\s*['"](serve|build)['"]/.exec(body)?.[1]
    if (apply === 'serve' || apply === 'build') plugin.apply = apply
    for (const hook of LOGGED_HOOKS) {
      const h = new RegExp(
        `\\b${hook}\\s*(?:\\([^)]*\\)|:\\s*(?:async\\s+)?(?:function\\s*)?\\([^)]*\\)\\s*(?:=>)?)\\s*\\{`,
      ).exec(body)
      if (!h) continue
      const start = h.index + h[0].length - 1
      const end = matchBrace(body, start)
      if (end < 0) continue
      plugin.hooks.push(hook)
      const logs: string[] = []
      for (const call of body.slice(start, end).matchAll(/console\.log\(([^)]*)\)/g)) {
        const value = literal(call[1]!)
        if (value !== null) logs.push(value)
      }
      if (logs.length) plugin.logs[hook] = logs
    }
    plugins.push(plugin)
  }
  return plugins
}

/** Lo que escriben los plugins de vite.config.js en un hook, en el orden de la lista */
export function hookLogs(
  vfs: ProjectSnapshot,
  command: 'serve' | 'build',
  hook: LoggedHook,
  plugins = inlinePlugins(vfs),
): string[] {
  return plugins.filter((p) => !p.apply || p.apply === command).flatMap((p) => p.logs[hook] ?? [])
}

export interface VisualizerOptions {
  filename: string
  template: string
}

/**
 * rollup-plugin-visualizer (7.3.0): si vite.config.js lo importa y lo llama en plugins,
 * el build escribe su informe en la raíz del proyecto (por defecto stats.html, treemap).
 * Con Vite 8.4.1 el informe del build no cambia: el plugin no escribe nada en la terminal.
 */
export function visualizerOptions(vfs: ProjectSnapshot): VisualizerOptions | null {
  const text = stripComments(configText(vfs))
  const imported =
    /import\s*\{\s*visualizer(?:\s+as\s+([\w$]+))?\s*\}\s*from\s*['"]rollup-plugin-visualizer['"]/.exec(
      text,
    )
  if (!imported) return null
  const fn = imported[1] ?? 'visualizer'
  const call = new RegExp(`\\bplugins\\s*:\\s*\\[[^\\]]*\\b${fn}\\s*\\(([^)]*)\\)`).exec(text)
  if (!call) return null
  const option = (key: string) =>
    new RegExp(`\\b${key}\\s*:\\s*['"]([^'"]+)['"]`).exec(call[1] ?? '')?.[1]
  return { filename: option('filename') ?? 'stats.html', template: option('template') ?? 'treemap' }
}

/** Peso real de stats.html (treemap) con el proyecto de la lección 32 */
export const VISUALIZER_STATS_HTML_BYTES = 184213

/** Contenido simulado del informe: el real es una página interactiva de unos 180 kB */
export function visualizerReport(options: VisualizerOptions): string {
  const note =
    'Informe de rollup-plugin-visualizer (simulado). El real es una página interactiva' +
    ` (plantilla ${options.template}) de unos ${Math.round(VISUALIZER_STATS_HTML_BYTES / 1000)} kB:` +
    ' ábrelo en el navegador. En Vite Explorer, el mapa del bundle está en la lección 36.'
  return options.filename.endsWith('.json')
    ? `{\n  "nota": "${note}"\n}\n`
    : `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8" />\n    <title>Rollup Visualizer</title>\n  </head>\n  <body>\n    <!-- ${note} -->\n  </body>\n</html>\n`
}
