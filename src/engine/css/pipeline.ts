/**
 * Qué le pasa a una hoja de estilos en el proyecto simulado, según su configuración:
 *   .scss → Sass (si está instalado) → PostCSS con Autoprefixer (si está configurado)
 * En el build, además, Lightning CSS minifica y ajusta prefijos y anidamiento a build.cssTarget.
 * Comprobado con Vite 8.4.1 el 5 dic 2026 (ver DECISIONES.md).
 */
import type { ProjectSnapshot } from '../types'
import { extension, isDir, readText } from '../vfs/vfs'
import { autoprefix } from './css'
import { queryRules, type CssTarget, type PrefixRules } from './prefixData'
import { SassError, compileSass } from './sass'

export const POSTCSS_CONFIGS = ['postcss.config.js', 'postcss.config.mjs', 'postcss.config.cjs']

export interface CssConfig {
  /** Autoprefixer en postcss.config: 'off' si no está, 'missing' si está pero sin instalar */
  autoprefixer: 'on' | 'off' | 'missing'
  postcssConfig: string | null
  /** Consulta de Browserslist tal como la escribió el alumno ('' si no hay) */
  rawQuery: string
  /** Consulta que se usa (las desconocidas se tratan como defaults) */
  query: string
  queryKnown: boolean
  /** Prefijos que pone Autoprefixer con esa consulta */
  rules: PrefixRules
  sassInstalled: boolean
  cssTarget: CssTarget
  cssMinify: boolean
}

export function normalizeQuery(q: string): string {
  return q
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/\s*([<>]=?)\s*/g, ' $1 ')
    .replace(/\s+/g, ' ')
    .replace(/\s*,\s*/g, ', ')
    .trim()
}

/** Consulta de Browserslist del proyecto: package.json o .browserslistrc */
export function browserslistQuery(vfs: ProjectSnapshot): string {
  const pkg = readText(vfs, 'package.json')
  if (pkg) {
    try {
      const list = (JSON.parse(pkg) as { browserslist?: string | string[] }).browserslist
      if (typeof list === 'string') return normalizeQuery(list)
      if (Array.isArray(list)) return normalizeQuery(list.join(', '))
    } catch {
      // package.json no válido: se ignora
    }
  }
  const rc = readText(vfs, '.browserslistrc')
  if (rc) {
    return normalizeQuery(
      rc
        .split('\n')
        .map((l) => l.replace(/#.*/, '').trim())
        .filter(Boolean)
        .join(', '),
    )
  }
  return ''
}

const MODERN_MIN: Record<string, number> = {
  chrome: 120,
  edge: 120,
  firefox: 120,
  safari: 18,
  ios: 18,
}

/** build.cssTarget de vite.config: 'modern' si todos los navegadores son recientes */
export function configCssTarget(vfs: ProjectSnapshot): CssTarget {
  const config = readText(vfs, 'vite.config.js') ?? readText(vfs, 'vite.config.ts') ?? ''
  const m = /\bcssTarget\s*:\s*(\[[^\]]*\]|["'`][^"'`]*["'`])/.exec(config)
  if (!m) return 'baseline'
  const entries = [...m[1]!.matchAll(/["'`]([^"'`]+)["'`]/g)].map((x) => x[1]!.trim())
  if (entries.length === 0) return 'baseline'
  if (entries.every((e) => e === 'esnext')) return 'modern'
  const modern = entries.every((e) => {
    const v = /^([a-z]+)(\d+(?:\.\d+)?)$/.exec(e)
    return v !== null && MODERN_MIN[v[1]!] !== undefined && parseFloat(v[2]!) >= MODERN_MIN[v[1]!]!
  })
  return modern ? 'modern' : 'baseline'
}

export function cssConfig(vfs: ProjectSnapshot): CssConfig {
  const postcssConfig = POSTCSS_CONFIGS.find((p) => readText(vfs, p) !== undefined) ?? null
  const usesAutoprefixer =
    postcssConfig !== null && /autoprefixer/.test(readText(vfs, postcssConfig) ?? '')
  const rawQuery = browserslistQuery(vfs)
  const known = rawQuery === '' || queryRules(rawQuery) !== null
  const query = rawQuery !== '' && known ? rawQuery : 'defaults'
  const config = readText(vfs, 'vite.config.js') ?? readText(vfs, 'vite.config.ts') ?? ''
  return {
    autoprefixer: !usesAutoprefixer
      ? 'off'
      : isDir(vfs, 'node_modules/autoprefixer')
        ? 'on'
        : 'missing',
    postcssConfig,
    rawQuery,
    query,
    queryKnown: known,
    rules: queryRules(query)!,
    sassInstalled: isDir(vfs, 'node_modules/sass-embedded') || isDir(vfs, 'node_modules/sass'),
    cssTarget: configCssTarget(vfs),
    cssMinify: !/\bcssMinify\s*:\s*false\b/.test(config),
  }
}

export interface ProcessedCss {
  css: string
  /** Error tal como lo muestra Vite (puede tener varias líneas) */
  error?: string
}

/** Una hoja de estilos tras Sass y PostCSS: lo que sirve el servidor de desarrollo */
export function processCssModule(vfs: ProjectSnapshot, path: string): ProcessedCss {
  let css = readText(vfs, path) ?? ''
  const config = cssConfig(vfs)
  const ext = extension(path)
  if (ext === 'scss' || ext === 'sass') {
    if (!config.sassInstalled) {
      return {
        css: '',
        error: `[plugin vite:css] ${path}\nError: Preprocessor dependency "sass-embedded" not found. Did you install it? Try \`npm install -D sass-embedded\`.`,
      }
    }
    try {
      css = compileSass(css)
    } catch (e) {
      const message = e instanceof SassError ? e.message : String(e)
      return { css: '', error: `[plugin vite:css] [sass] ${message}\n  ${path}` }
    }
  }
  if (config.autoprefixer === 'missing') {
    return {
      css: '',
      error: `[plugin vite:css] ${path}\nFailed to load PostCSS config: Cannot find package 'autoprefixer' imported from ${config.postcssConfig}`,
    }
  }
  if (config.autoprefixer === 'on') css = autoprefix(css, config.rules)
  return { css }
}
