/**
 * Modelos de las visuales de la fase 9 (configuración avanzada). Leen el proyecto del alumno
 * y, donde muestran salidas de Vite o de Vitest, usan las capturadas el 6 dic 2026 con
 * Vite 8.4.1 y Vitest 5.1.2 (src/lessons/phase-09.real.json).
 */
import { envFiles, ENV_PREFIX, loadEnv } from '../../engine/config/env'
import {
  applyAlias,
  configAliases,
  configBaseFor,
  configIsFunction,
  DEFAULT_DEV_PORT,
  normalizeBaseValue,
  previewPort,
  serverPort,
  serverProxy,
  type Alias,
} from '../../engine/config/viteConfig'
import { jsStaticImports, jsDynamicImports } from '../../engine/simulator/graph'
import { runVitest, type VitestAssertion } from '../../engine/test/vitest'
import type { ProjectSnapshot } from '../../engine/types'
import { dirname, isFile, normalizePath, readText } from '../../engine/vfs/vfs'
import real from '../../lessons/phase-09.real.json'

const REAL = real as unknown as Record<string, string[]>

/* ---------- Lección 28: sandbox de vite.config.js ---------- */

export interface SandboxOptions {
  base: '/' | '/mi-web/' | './'
  port: number
  outDir: 'dist' | 'docs'
  minify: boolean
}

/** Valores de la configuración del alumno, para empezar el sandbox desde ellos */
export function sandboxFromProject(vfs: ProjectSnapshot): SandboxOptions {
  const base = configBaseFor(vfs, { command: 'build', mode: 'production' })
  const text = readText(vfs, 'vite.config.js') ?? ''
  return {
    base: base === '/mi-web/' || base === './' ? base : '/',
    port: serverPort(vfs),
    outDir: /\boutDir\s*:\s*["'`]\.?\/?docs/.test(text) ? 'docs' : 'dist',
    minify: !/\bminify\s*:\s*false\b/.test(text),
  }
}

export interface SandboxResult {
  config: string
  devUrl: string
  previewUrl: string
  build: string[]
  /** De dónde salen las líneas del build */
  source: 'real' | 'deducido'
  notes: string[]
}

/** Lo que haría Vite con estas opciones (líneas de builds reales del proyecto de la lección 27) */
export function sandboxResult(o: SandboxOptions): SandboxResult {
  const config = [
    "import { defineConfig } from 'vite'",
    '',
    'export default defineConfig({',
    ...(o.base !== '/' ? [`  base: '${o.base}',`] : []),
    ...(o.port !== DEFAULT_DEV_PORT ? ['  server: {', `    port: ${o.port},`, '  },'] : []),
    ...(o.outDir !== 'dist' || !o.minify
      ? [
          '  build: {',
          ...(o.outDir !== 'dist' ? [`    outDir: '${o.outDir}',`] : []),
          ...(!o.minify ? ['    minify: false,'] : []),
          '  },',
        ]
      : []),
    '})',
  ].join('\n')
  const urlBase = o.base === './' ? '/' : o.base
  const lines = (o.minify ? REAL.base27! : REAL.nominify!).filter((l) => !l.startsWith('vite v'))
  const build = lines.map((l) => (o.outDir === 'docs' ? l.replace(/^dist\//, 'docs/') : l))
  const notes: string[] = []
  const both = o.outDir === 'docs' && !o.minify
  if (!o.minify) {
    notes.push(
      'Sin minificar, el JS pasa de 3,30 kB a 6,07 kB y el CSS de 0,89 kB a 1,18 kB: minify: false también desactiva la minificación del CSS.',
    )
  }
  if (o.outDir === 'docs') {
    notes.push(
      "Con outDir: 'docs' el resultado va a docs/ en lugar de dist/. GitHub Pages puede publicar la carpeta docs/ de una rama sin GitHub Actions.",
    )
  }
  if (o.base !== '/mi-web/') {
    notes.push(
      "Los pesos se midieron con base: '/mi-web/'. Con otra base cambian unos bytes en index.html y en el JS (las rutas son más cortas o más largas).",
    )
  }
  return {
    config,
    devUrl: `http://localhost:${o.port}${urlBase}`,
    previewUrl: `http://localhost:4173${urlBase}`,
    build,
    source: both ? 'deducido' : 'real',
    notes,
  }
}

/* ---------- Lección 29: alias ---------- */

export interface AliasRow {
  spec: string
  /** Archivo al que llega, o null si Vite no lo resuelve */
  file: string | null
  exists: boolean
  via: 'alias' | 'relativa' | 'paquete' | 'sin resolver'
}

export function aliasRows(
  vfs: ProjectSnapshot,
  from = 'src/js/main.js',
): {
  aliases: Alias[]
  rows: AliasRow[]
} {
  const aliases = configAliases(vfs)
  const code = readText(vfs, from) ?? ''
  const specs = [...new Set([...jsStaticImports(code), ...jsDynamicImports(code)])]
  const rows = specs.map((spec): AliasRow => {
    const clean = spec.split('?')[0]!
    const aliased = applyAlias(clean, aliases)
    if (aliased !== null) return { spec, file: aliased, exists: isFile(vfs, aliased), via: 'alias' }
    if (/^\.{1,2}\//.test(clean)) {
      const file = normalizePath(`${dirname(from)}/${clean}`)
      return { spec, file, exists: isFile(vfs, file), via: 'relativa' }
    }
    if (clean === 'vite' || clean.startsWith('node:')) {
      return { spec, file: null, exists: true, via: 'paquete' }
    }
    return { spec, file: null, exists: false, via: 'sin resolver' }
  })
  return { aliases, rows }
}

/** Error real de Vite 8.4.1 cuando falta el alias (build y servidor de desarrollo) */
export const ALIAS_ERRORS = {
  build: REAL.noalias!,
  dev: REAL.noaliasDev!.map((l) => l.replace(/^\d\d:\d\d:\d\d /, '')),
}

/* ---------- Lecciones 30 y 31: variables de entorno y modos ---------- */

export interface EnvRow {
  name: string
  value: string
  file: string
  /** Llega a import.meta.env (prefijo VITE_) */
  exposed: boolean
}

export interface EnvView {
  command: 'serve' | 'build'
  mode: string
  /** Archivos que mira Vite, en orden, y si existen */
  files: { file: string; exists: boolean }[]
  rows: EnvRow[]
  base: string
  port: number
  /** La configuración es una función ({ command, mode }) => … */
  configFunction: boolean
  /** import.meta.env tal como lo ve el navegador */
  importMetaEnv: Record<string, string | boolean>
}

export function envView(vfs: ProjectSnapshot, command: 'serve' | 'build', mode?: string): EnvView {
  const m = mode ?? (command === 'build' ? 'production' : 'development')
  const env = loadEnv(vfs, m)
  const rows = Object.keys(env.all)
    .sort()
    .map((name) => ({
      name,
      value: env.all[name]!,
      file: env.source[name]!,
      exposed: name.startsWith(ENV_PREFIX),
    }))
  const base = configBaseFor(vfs, { command, mode: m })
  const dev = command === 'serve'
  const importMetaEnv: Record<string, string | boolean> = {
    ...env.exposed,
    BASE_URL: base,
    DEV: dev,
    MODE: m,
    PROD: !dev,
    SSR: false,
  }
  return {
    command,
    mode: m,
    files: envFiles(m).map((file) => ({ file, exists: isFile(vfs, file) })),
    rows,
    base: normalizeBaseValue(base),
    port: dev ? serverPort(vfs) : previewPort(vfs),
    configFunction: configIsFunction(vfs),
    importMetaEnv: Object.fromEntries(
      Object.keys(importMetaEnv)
        .sort()
        .map((k) => [k, importMetaEnv[k]!]),
    ),
  }
}

/** Modos que tiene sentido ofrecer: los de siempre y los de los .env.[modo] del proyecto */
export function knownModes(vfs: ProjectSnapshot): string[] {
  const modes = new Set(['development', 'production'])
  for (const p of Object.keys(vfs)) {
    const m = /^\.env\.([\w-]+?)(\.local)?$/.exec(p)
    if (m && m[1] !== 'local') modes.add(m[1]!)
  }
  return [...modes]
}

/* ---------- Lección 32: proxy ---------- */

export interface ProxyScenario {
  id: 'sin-proxy' | 'sin-api' | 'con-api'
  title: string
  request: string
  status: number
  response: string
  terminal?: string[]
  explanation: string
}

const responses = REAL as unknown as {
  proxyNone: Record<string, { status: number; type: string | null; body: string }>
  proxyNoApi: Record<string, { status: number; body: string }>
  proxyApi: Record<string, { status: number; type: string | null; body: string }>
  proxyErr: string[]
}

/** Los tres casos medidos con fetch('/api/mensaje') contra el servidor de Vite real */
export function proxyScenarios(): ProxyScenario[] {
  const none = responses.proxyNone['/api/mensaje {}']!
  const json = responses.proxyNone['/api/mensaje {"accept":"application/json"}']!
  const down = responses.proxyNoApi['/api/mensaje']!
  const up = responses.proxyApi['/api/mensaje {}']!
  return [
    {
      id: 'sin-proxy',
      title: 'Sin proxy',
      request: "fetch('/api/mensaje')",
      status: none.status,
      response: `${none.type} · la página index.html`,
      explanation: `Vite no sabe nada de /api: como la ruta no existe, devuelve index.html con un 200. Tu código esperaba JSON y recibe HTML. Si la petición pide JSON (Accept: application/json), la respuesta es ${json.status}.`,
    },
    {
      id: 'sin-api',
      title: 'Proxy, pero la API está parada',
      request: "fetch('/api/mensaje')",
      status: down.status,
      response: '502 Bad Gateway, sin cuerpo',
      terminal: responses.proxyErr.map((l) => l.replace(/^\d\d:\d\d:\d\d /, '')),
      explanation:
        'Vite reenvía la petición a http://localhost:3001, pero ahí no responde nadie. En la terminal de Vite aparece el error del proxy.',
    },
    {
      id: 'con-api',
      title: 'Proxy y API en marcha',
      request: "fetch('/api/mensaje')",
      status: up.status,
      response: `${up.type} · ${up.body}`,
      explanation:
        'Vite reenvía la petición a la API y te devuelve su respuesta. Para el navegador es el mismo origen (localhost:3000): no hay problemas de CORS.',
    },
  ]
}

export function proxyRules(vfs: ProjectSnapshot) {
  return serverProxy(vfs)
}

/* ---------- Lección 32: Vitest ---------- */

export interface CharDiff {
  char: string
  code: string
  /** Distinto en la otra cadena */
  differs: boolean
}

/** Carácter a carácter, con su código Unicode: deja ver el espacio duro de Intl */
export function charDiff(a: string, b: string): [CharDiff[], CharDiff[]] {
  const row = (s: string, other: string) =>
    [...s].map((char, i) => ({
      char: char === ' ' ? '␣' : char === '\u00a0' ? '⍽' : char,
      code: `U+${char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`,
      differs: [...other][i] !== char,
    }))
  return [row(a, b), row(b, a)]
}

export function vitestView(vfs: ProjectSnapshot) {
  const run = runVitest(vfs)
  const failures: { file: string; name: string; assertion: VitestAssertion }[] = []
  for (const f of run.files)
    for (const c of f.cases)
      if (c.failure) failures.push({ file: f.path, name: c.name, assertion: c.failure })
  return { run, failures }
}
