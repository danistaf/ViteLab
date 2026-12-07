/**
 * Empaquetado simulado del JavaScript en `vite build` (Vite 8: Rolldown + Oxc).
 *
 * - Todo el JS que se importa de forma estática va en un fragmento de entrada (index).
 * - Cada módulo que solo se carga con import() va en un fragmento aparte, con su nombre.
 * - Si el código del proyecto coincide con una captura real (sin contar comentarios ni
 *   espacios), el contenido es el del build real. Si no, se genera una aproximación
 *   (sustituye import.meta.env y quita espacios y comentarios) marcada como aproximada.
 */
import { IMAGE_JS_BUILDS } from '../../content/imageJsBuilds'
import { JS_BUILDS } from '../../content/jsBuilds'
import { FINAL_JS_BUILDS } from '../../content/finalJsBuilds'
import { PAGES_JS_BUILDS } from '../../content/pagesJsBuilds'
import type { ProjectSnapshot } from '../types'
import { basename, readText } from '../vfs/vfs'
import { ARCHITECTURE_JS_BUILDS } from '../../content/architectureFiles'
import { CONFIG_JS_BUILDS } from '../../content/configJsBuilds'
import { PERF_JS_BUILDS } from '../../content/perfJsBuilds'
import type { CapturedJsBuild } from '../../content/jsBuilds'
import { lazyModules, resolveSpecifier, type ModuleGraph } from '../simulator/graph'
import { applyAlias, configAliases, type Alias } from '../config/viteConfig'

export type ViteMode = 'development' | 'production' | (string & {})

/**
 * import.meta.env tal como lo define Vite: las claves fijas y las variables VITE_ del modo,
 * en orden alfabético (salida real de Vite 8.4.1). DEV es true en el servidor de desarrollo
 * aunque el modo sea otro; en un build, PROD es true también con --mode staging.
 */
export function viteEnv(
  mode: ViteMode,
  base: string,
  vars: Record<string, string> = {},
  dev = mode === 'development',
): Record<string, string | boolean> {
  const env: Record<string, string | boolean> = {
    ...vars,
    BASE_URL: base,
    DEV: dev,
    MODE: mode,
    PROD: !dev,
    SSR: false,
  }
  return Object.fromEntries(
    Object.keys(env)
      .sort()
      .map((k) => [k, env[k]!]),
  )
}

/** Lo que Vite añade al principio de cada módulo en dev (salida real de Vite 8.4.1) */
export function devEnvPrelude(
  base: string,
  vars: Record<string, string> = {},
  mode: ViteMode = 'development',
): string {
  const env = viteEnv(mode, base, vars, true)
  const body = Object.entries(env)
    .map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`)
    .join(', ')
  return `import.meta.env = {${body}};`
}

export interface JsChunk {
  /** Nombre del archivo: el de la entrada (index…), el del módulo compartido o el del import() */
  name: string
  modules: string[]
  /** Contenido; __CHUNK_nombre__ marca el archivo con hash de otro fragmento */
  content: string
  kind: 'entry' | 'shared' | 'dynamic'
  /** Solo en las entradas: la página HTML que lo carga */
  page?: string
}

export interface JsBundle {
  chunks: JsChunk[]
  /** true si el contenido no sale de una captura real */
  approximate: boolean
}

/**
 * Huella del código para compararlo con las capturas: sin comentarios, sin espacios
 * fuera de cadenas, sin punto y coma, con comillas simples y los nombres importados en orden.
 */
export function jsFingerprint(code: string): string {
  let out = ''
  let space = false
  const push = (s: string) => {
    if (space && /[\w$]$/.test(out) && /^[\w$]/.test(s)) out += ' '
    space = false
    out += s
  }
  let i = 0
  while (i < code.length) {
    const c = code[i]!
    const next = code[i + 1]
    if (c === '/' && next === '/') {
      while (i < code.length && code[i] !== '\n') i++
      space = true
    } else if (c === '/' && next === '*') {
      const end = code.indexOf('*/', i + 2)
      i = end === -1 ? code.length : end + 2
      space = true
    } else if (/\s/.test(c)) {
      space = true
      i++
    } else if (c === ';') {
      space = true
      i++
    } else if (c === '`' || c === '"' || c === "'") {
      let j = i + 1
      while (j < code.length && code[j] !== c) j += code[j] === '\\' ? 2 : 1
      const body = code.slice(i + 1, j)
      push(c === '`' ? `\`${body}\`` : body.includes("'") ? `${c}${body}${c}` : `'${body}'`)
      i = j + 1
    } else {
      push(c)
      i++
    }
  }
  return out.replace(
    /import\{([^}]*)\}from/g,
    (_, names: string) => `import{${names.split(',').filter(Boolean).sort().join(',')}}from`,
  )
}

const CAPTURES = [
  ...JS_BUILDS,
  ...IMAGE_JS_BUILDS,
  ...PAGES_JS_BUILDS,
  ...FINAL_JS_BUILDS,
  ...CONFIG_JS_BUILDS,
  ...ARCHITECTURE_JS_BUILDS,
  ...PERF_JS_BUILDS,
]

/** El alias que usa el curso en las capturas: '@' → src */
const COURSE_ALIASES: Alias[] = [{ find: '@', replacement: 'src' }]

const capturedKeys = new Map<number, string>()
function captureKey(i: number): string {
  let key = capturedKeys.get(i)
  if (key === undefined) {
    key = sourcesKey(CAPTURES[i]!.sources, COURSE_ALIASES)
    capturedKeys.set(i, key)
  }
  return key
}

/**
 * Clave para comparar con las capturas. Un import con alias ('@/js/x.js') cuenta como su ruta
 * relativa ('./x.js'): Rolldown genera el mismo código (comprobado con Vite 8.4.1).
 */
function sourcesKey(sources: Record<string, string>, aliases: Alias[]): string {
  return JSON.stringify(
    Object.keys(sources)
      .sort()
      .map((p) => [p, jsFingerprint(unalias(sources[p]!, p, aliases))]),
  )
}

/** Cambia los imports con alias por la ruta relativa equivalente */
export function unalias(code: string, from: string, aliases: Alias[]): string {
  if (aliases.length === 0) return code
  const fromDir = from.split('/').slice(0, -1)
  return code.replace(
    /(\bimport\s*(?:[\w*{}\s,$]+\s+from\s*)?\(?\s*)(["'])([^"'\n]+)\2/g,
    (all, head: string, q: string, spec: string) => {
      const target = applyAlias(spec.split(/[?#]/)[0]!, aliases)
      if (target === null) return all
      const to = target.split('/')
      let i = 0
      while (i < fromDir.length && i < to.length - 1 && fromDir[i] === to[i]) i++
      const up = fromDir.length - i
      const rel = [...Array<string>(up).fill('..'), ...to.slice(i)].join('/')
      const suffix = spec.slice(spec.split(/[?#]/)[0]!.length)
      return `${head}${q}${up === 0 ? `./${rel}` : rel}${suffix}${q}`
    },
  )
}

/** Variables VITE_ que usa el código (sus valores quedan escritos en el build) */
function usedEnvVars(sources: Record<string, string>): string[] {
  const names = new Set<string>()
  for (const code of Object.values(sources)) {
    for (const m of code.matchAll(/\bimport\.meta\.env\.(VITE_\w+)/g)) names.add(m[1]!)
  }
  return [...names].sort()
}

const usesEnv = (sources: Record<string, string>) =>
  Object.values(sources).some((c) => /\bimport\.meta\.env\b/.test(c))

/** El polyfill de modulepreload que Vite pone al principio del fragmento de entrada */
const CAPTURED_ENTRY = JS_BUILDS[0]!.chunks[0]!.content
export const MODULEPRELOAD_POLYFILL = `${CAPTURED_ENTRY.slice(0, CAPTURED_ENTRY.indexOf('})()') + 4)};`

const chunkName = (path: string) => basename(path).replace(/\.[^.]+$/, '')

export interface BundleEntry {
  /** Nombre del fragmento de entrada (index, servicios…) */
  name: string
  /** Página HTML */
  page: string
  graph: ModuleGraph
}

/**
 * Agrupa el JS del proyecto en fragmentos, como Rolldown:
 * - un fragmento de entrada por página;
 * - con varias páginas, lo que comparten (y el polyfill de modulepreload) va en un fragmento
 *   común, con el nombre del primer módulo compartido;
 * - cada módulo que solo se carga con import() va en un fragmento aparte.
 * null si ninguna página carga JS.
 */
export interface BundleOptions {
  /** Modo del build: production por defecto, staging con --mode staging… */
  mode?: string
  /** Variables VITE_ de los archivos .env del modo */
  vars?: Record<string, string>
}

export function bundleJs(
  vfs: ProjectSnapshot,
  entries: BundleEntry[],
  base: string,
  rewrite: (code: string, from: string) => string = (c) => c,
  options: BundleOptions = {},
): JsBundle | null {
  const mode = options.mode ?? 'production'
  const vars = options.vars ?? {}
  const lazy = new Set<string>()
  const lazySets = entries.map((e) => lazyModules(e.graph, e.page))
  const nodes: ModuleGraph['nodes'] = {}
  const order: string[] = []
  for (const e of entries) {
    for (const p of e.graph.order) {
      if (!nodes[p]) {
        nodes[p] = e.graph.nodes[p]!
        order.push(p)
      }
    }
  }
  // Un módulo es «lazy» si ninguna página lo carga al abrirse
  for (const p of order)
    if (lazySets.every((s, i) => s.has(p) || !entries[i]!.graph.nodes[p])) lazy.add(p)
  const js = order.filter((p) => nodes[p]?.kind === 'js')
  if (js.length === 0) return null

  // Dependencias primero, como Rolldown
  const ordered = (roots: string[], allowed: (p: string) => boolean): string[] => {
    const seen = new Set<string>()
    const out: string[] = []
    const visit = (p: string) => {
      if (seen.has(p) || !allowed(p)) return
      seen.add(p)
      const n = nodes[p]
      for (const i of n?.imports ?? []) if (!n!.dynamicImports.includes(i)) visit(i)
      if (n?.kind === 'js') out.push(p)
    }
    roots.forEach(visit)
    return out
  }
  const pageModules = entries.map((e) =>
    ordered(e.graph.nodes[e.page]?.imports ?? [], (p) => !lazy.has(p)),
  )
  const shared = new Set(
    js.filter((p) => pageModules.filter((mods) => mods.includes(p)).length > 1),
  )
  const chunks: JsChunk[] = entries
    .map((e, i) => ({
      name: e.name,
      page: e.page,
      modules: pageModules[i]!.filter((p) => !shared.has(p)),
      content: '',
      kind: 'entry' as const,
    }))
    .filter((_, i) => pageModules[i]!.length > 0)
  const sharedModules = [...new Set(pageModules.flat().filter((p) => shared.has(p)))]
  // Con varias páginas con JS, el polyfill de modulepreload también es compartido
  const multi = chunks.length > 1
  if (multi) {
    chunks.push({
      name: sharedModules[0] ? chunkName(sharedModules[0]) : 'modulepreload-polyfill',
      modules: sharedModules,
      content: '',
      kind: 'shared',
    })
  }
  const dynamicRoots = js.filter(
    (p) => lazy.has(p) && js.some((q) => nodes[q]!.dynamicImports.includes(p)),
  )
  for (const root of dynamicRoots) {
    chunks.push({
      name: chunkName(root),
      modules: ordered([root], (p) => lazy.has(p)),
      content: '',
      kind: 'dynamic',
    })
  }

  // ¿Coincide con un build real capturado?
  const sources = Object.fromEntries(js.map((p) => [p, readText(vfs, p) ?? '']))
  const key = sourcesKey(sources, configAliases(vfs))
  const hasDynamic = dynamicRoots.length > 0
  // MODE y las variables VITE_ quedan escritos en el JS: tienen que coincidir con la captura
  const envMatches = (b: CapturedJsBuild) =>
    !usesEnv(sources) ||
    ((b.mode ?? 'production') === mode &&
      usedEnvVars(sources).every((k) => (b.env ?? {})[k] === vars[k]))
  const captured = CAPTURES.find(
    (b, i) =>
      captureKey(i) === key &&
      envMatches(b) &&
      (!hasDynamic || b.base === base) &&
      b.chunks.length === chunks.length &&
      // El nombre de una entrada (index, main…) no cambia su contenido: nadie la importa
      b.chunks.every((c, j) => c.name === chunks[j]!.name || chunks[j]!.kind === 'entry'),
  )
  if (captured) {
    captured.chunks.forEach((c, j) => (chunks[j]!.content = c.content))
    return { chunks, approximate: false }
  }

  const env = viteEnv(mode, base, vars, false)
  const sharedChunk = chunks.find((c) => c.kind === 'shared')
  const approximate = (path: string) => {
    let code = rewrite(readText(vfs, path) ?? '', path)
    code = code
      .replace(/\bimport\.meta\.env\.(\w+)/g, (_, k: string) =>
        k in env ? JSON.stringify(env[k]) : 'void 0',
      )
      .replace(/\bimport\.meta\.env\b/g, JSON.stringify(env))
      .replace(/\bimport\(\s*["']([^"']+)["']\s*\)/g, (all, spec: string) => {
        const target = resolveSpecifier(path, spec, configAliases(vfs))
        return target && dynamicRoots.includes(target)
          ? `import(\`./__CHUNK_${chunkName(target)}__\`)`
          : all
      })
    return (
      minifyJs(code)
        .split('\n')
        // Un recurso importado se convierte en su URL final
        .map((l) =>
          l.replace(
            /^import\s+([\w$]+)\s+from\s+(["'])((?:\/|data:)[^"']*)\2;?$/,
            'const $1=$2$3$2',
          ),
        )
        .filter((l) => !/^import\s/.test(l))
        .map((l) => l.replace(/^export\s+(default\s+)?/, ''))
        .join('\n')
    )
  }
  for (const chunk of chunks) {
    const body = chunk.modules.map(approximate).filter(Boolean).join('\n')
    if (chunk.kind === 'dynamic') chunk.content = body
    else if (chunk.kind === 'shared' || !multi) chunk.content = `${MODULEPRELOAD_POLYFILL}${body}`
    else chunk.content = `import"./__CHUNK_${sharedChunk!.name}__";${body}`
  }
  return { chunks, approximate: true }
}

/** Minificación aproximada: quita comentarios, sangría y líneas vacías */
export function minifyJs(code: string): string {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((l) => l.replace(/(^|\s)\/\/.*$/, '').trim())
    .filter(Boolean)
    .join('\n')
}
