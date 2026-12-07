/**
 * Lighthouse y Core Web Vitals en el simulador.
 *
 * Lighthouse no se ejecuta en el navegador del curso. Las puntuaciones y métricas que se enseñan
 * son mediciones reales de Lighthouse 13.7.0 sobre `vite preview` del proyecto del curso
 * (src/content/perfFiles.ts). Lo que sí se calcula con el proyecto del alumno son las
 * comprobaciones deterministas que cambian esas puntuaciones en el curso:
 * - meta description en cada página (auditoría meta-description, SEO);
 * - contraste del texto del menú sobre su fondo (color-contrast, accesibilidad), con la fórmula
 *   de WCAG 2;
 * - width y height en cada <img> (unsized-images, CLS);
 * - fetchpriority="high" en la imagen principal (lcp-discovery-insight, LCP).
 */
import { LIGHTHOUSE_RUNS, type LighthouseRun } from '../../content/perfFiles'
import { buildInputs } from '../html/pages'
import type { ProjectSnapshot } from '../types'
import { isFile, readText } from '../vfs/vfs'

// ---------------------------------------------------------------------------
// Colores y contraste (WCAG 2)

export type Rgba = [number, number, number, number]

const NAMED: Record<string, Rgba> = {
  white: [255, 255, 255, 1],
  black: [0, 0, 0, 1],
  transparent: [0, 0, 0, 0],
}

/** Color CSS sencillo: #rgb, #rrggbb, rgb()/rgba() con comas o espacios y alfa, white, black */
export function parseColor(value: string): Rgba | null {
  const v = value.trim().toLowerCase()
  if (NAMED[v]) return NAMED[v]!
  let m = /^#([0-9a-f]{3})$/.exec(v)
  if (m) {
    const [r, g, b] = m[1]!.split('').map((c) => parseInt(c + c, 16))
    return [r!, g!, b!, 1]
  }
  m = /^#([0-9a-f]{6})$/.exec(v)
  if (m) {
    const n = parseInt(m[1]!, 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1]
  }
  m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[/,]\s*([\d.]+%?))?\s*\)$/.exec(v)
  if (m) {
    const alpha = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4]
    return [+m[1]!, +m[2]!, +m[3]!, alpha]
  }
  return null
}

/** Color encima de otro opaco */
export function blend(top: Rgba, under: Rgba): Rgba {
  const a = top[3]
  return [0, 1, 2].map((i) => Math.round(top[i]! * a + under[i]! * (1 - a))).concat(1) as Rgba
}

function luminance([r, g, b]: Rgba): number {
  const ch = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)
}

export function contrastRatio(a: Rgba, b: Rgba): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (l1! + 0.05) / (l2! + 0.05)
}

export const toHex = (c: Rgba) =>
  '#' +
  c
    .slice(0, 3)
    .map((n) => n.toString(16).padStart(2, '0'))
    .join('')

// ---------------------------------------------------------------------------
// Lectura sencilla del CSS: reglas con un selector exacto (también dentro de @supports y
// @media, que el navegador de Lighthouse cumple), la última declaración gana

function declarations(css: string, selector: string, property: string): string[] {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const out: string[] = []
  const rule = /([^{}]+)\{([^{}]*)\}/g
  for (const m of clean.matchAll(rule)) {
    const selectors = m[1]!.split(',').map((s) => s.trim())
    if (!selectors.includes(selector)) continue
    for (const d of m[2]!.split(';')) {
      const i = d.indexOf(':')
      if (i !== -1 && d.slice(0, i).trim() === property) out.push(d.slice(i + 1).trim())
    }
  }
  return out
}

function resolveVars(value: string, css: string): string {
  return value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)/g, (all, name: string, fb) => {
    const v = declarations(css, ':root', name).pop()
    return v ?? fb ?? all
  })
}

function colorOf(css: string, selector: string, property: string): Rgba | null {
  const v = declarations(css, selector, property).pop()
  return v ? parseColor(resolveVars(v, css).replace(/\s*!important$/, '')) : null
}

export interface MenuContrast {
  ratio: number
  foreground: string
  background: string
}

/**
 * Contraste de los enlaces del menú (.menu a) sobre el fondo del menú, que es transparente
 * encima de la cabecera (.cabecera). Es el fallo real de Lighthouse en el proyecto del curso.
 */
export function menuContrast(vfs: ProjectSnapshot): MenuContrast | null {
  const css = readText(vfs, 'src/css/style.css')
  if (!css) return null
  const header = colorOf(css, '.cabecera', 'background') ?? NAMED.white!
  const menu = colorOf(css, '.menu', 'background') ?? NAMED.transparent!
  const text = colorOf(css, '.menu a', 'color') ?? colorOf(css, '.cabecera', 'color')
  if (!text) return null
  const bg = blend(menu, header[3] < 1 ? blend(header, NAMED.white!) : header)
  const fg = text[3] < 1 ? blend(text, bg) : text
  return { ratio: contrastRatio(fg, bg), foreground: toHex(fg), background: toHex(bg) }
}

// ---------------------------------------------------------------------------
// Páginas, imágenes y meta description

const PARTIALS_DIR = 'src/partials/'

function pagePaths(vfs: ProjectSnapshot): string[] {
  return (buildInputs(vfs) ?? [{ path: 'index.html' }])
    .map((p) => p.path)
    .filter((p) => isFile(vfs, p))
}

export function metaDescription(html: string): string | null {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    if (!/\bname=["']description["']/i.test(tag)) continue
    return /\bcontent=["']([^"']*)["']/i.exec(tag)?.[1]?.trim() ?? ''
  }
  return null
}

/** Páginas sin meta description (o con ella vacía) */
export function pagesWithoutDescription(vfs: ProjectSnapshot): string[] {
  return pagePaths(vfs).filter((p) => !metaDescription(readText(vfs, p) ?? ''))
}

export interface ImgTag {
  file: string
  line: number
  tag: string
  width: boolean
  height: boolean
  fetchpriority: string | null
  className: string | null
}

/** Etiquetas <img> de las páginas, los fragmentos HTML y el JavaScript de src/ */
export function imgTags(vfs: ProjectSnapshot): ImgTag[] {
  const files = [
    ...pagePaths(vfs),
    ...Object.keys(vfs).filter(
      (p) =>
        (p.startsWith(PARTIALS_DIR) && p.endsWith('.html')) ||
        (p.startsWith('src/') && p.endsWith('.js')),
    ),
  ]
  const out: ImgTag[] = []
  for (const file of files) {
    const text = readText(vfs, file)
    if (!text) continue
    for (const m of text.matchAll(/<img\b[^>]*>/gi)) {
      const tag = m[0]
      const attr = (name: string) =>
        new RegExp(`\\s${name}=["']([^"']*)["']`, 'i').exec(tag)?.[1] ?? null
      out.push({
        file,
        line: text.slice(0, m.index).split('\n').length,
        tag,
        width: attr('width') !== null,
        height: attr('height') !== null,
        fetchpriority: attr('fetchpriority'),
        className: attr('class'),
      })
    }
  }
  return out
}

export const unsizedImages = (vfs: ProjectSnapshot) =>
  imgTags(vfs).filter((t) => !t.width || !t.height)

/** La imagen principal (el elemento LCP en Lighthouse): la portada de main.js */
export function lcpImage(vfs: ProjectSnapshot): ImgTag | null {
  const tags = imgTags(vfs)
  return tags.find((t) => t.className === 'portada') ?? null
}

// ---------------------------------------------------------------------------
// Informe

export interface PerfChecks {
  /** Páginas sin meta description */
  missingDescription: string[]
  contrast: MenuContrast | null
  contrastOk: boolean
  unsized: ImgTag[]
  lcp: ImgTag | null
  lcpPriority: boolean
}

export const CONTRAST_MIN = 4.5

export function perfChecks(vfs: ProjectSnapshot): PerfChecks {
  const contrast = menuContrast(vfs)
  const lcp = lcpImage(vfs)
  return {
    missingDescription: pagesWithoutDescription(vfs),
    contrast,
    contrastOk: !contrast || contrast.ratio >= CONTRAST_MIN,
    unsized: unsizedImages(vfs),
    lcp,
    lcpPriority: lcp?.fetchpriority?.toLowerCase() === 'high',
  }
}

export interface LighthouseView {
  /** Clave de la medición real con las mismas correcciones, o null si es una estimación */
  run: string | null
  mobile: LighthouseRun
  desktop: LighthouseRun
  checks: PerfChecks
  /** Otras mediciones reales del mismo estado (la variación entre ejecuciones) */
  repeats: LighthouseRun[]
}

/**
 * Elige la medición real que corresponde a las correcciones del proyecto. Si ninguna
 * coincide, devuelve una estimación a partir de la más parecida (y lo indica con run = null).
 */
export function lighthouseView(vfs: ProjectSnapshot): LighthouseView {
  const checks = perfChecks(vfs)
  const meta = checks.missingDescription.length === 0
  const sized = checks.unsized.length === 0
  const key =
    !sized && meta && checks.contrastOk && !checks.lcpPriority
      ? 'nodims'
      : !sized
        ? null
        : checks.lcpPriority
          ? meta && checks.contrastOk
            ? 'fetchprio'
            : null
          : meta && checks.contrastOk
            ? 'contrast'
            : meta
              ? 'meta'
              : checks.contrastOk
                ? 'contrastonly'
                : 'base'
  if (key) {
    const runs = LIGHTHOUSE_RUNS[key]!
    return {
      run: key,
      mobile: runs.mobile,
      desktop: runs.desktop,
      checks,
      repeats: key === 'nodims' ? [LIGHTHOUSE_RUNS.nodims2!.mobile] : [],
    }
  }
  // Estimación: la medición final con las puntuaciones de las categorías que dependen de
  // estas comprobaciones (91 y 94 son las reales con un fallo de SEO o de accesibilidad)
  const estimate = (r: LighthouseRun): LighthouseRun => ({
    ...r,
    scores: {
      ...r.scores,
      accessibility: checks.contrastOk ? 100 : 94,
      seo: meta ? 100 : 91,
    },
    failing: [
      ...(checks.contrastOk ? [] : ['color-contrast']),
      ...(meta ? [] : ['meta-description']),
      ...(sized ? [] : ['unsized-images']),
      ...r.failing.filter(
        (f) => !['color-contrast', 'meta-description', 'unsized-images'].includes(f),
      ),
    ],
  })
  const ref = LIGHTHOUSE_RUNS.fetchprio!
  return {
    run: null,
    mobile: estimate(ref.mobile),
    desktop: estimate(ref.desktop),
    checks,
    repeats: [],
  }
}

/** Umbrales oficiales de Core Web Vitals (web.dev), en el percentil 75 de las visitas */
export const CWV_THRESHOLDS = {
  lcp: { good: 2.5, poor: 4, unit: 's' },
  inp: { good: 200, poor: 500, unit: 'ms' },
  cls: { good: 0.1, poor: 0.25, unit: '' },
} as const

export type CwvMetric = keyof typeof CWV_THRESHOLDS

export function cwvRating(metric: CwvMetric, value: number): 'good' | 'needs-improvement' | 'poor' {
  const t = CWV_THRESHOLDS[metric]
  return value <= t.good ? 'good' : value <= t.poor ? 'needs-improvement' : 'poor'
}
