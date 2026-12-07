/**
 * Modelos de las visuales de la fase 8 (imágenes). Funciones puras sobre el proyecto
 * virtual y el build simulado, para poder probarlas sin interfaz.
 */
import { PORTADA_CROPS, PORTADA_QUALITY } from '../../content/imageData'
import { configPlugins } from '../../engine/images/images'
import { ASSETS_INLINE_LIMIT, simulateBuild, type BuildResult } from '../../engine/simulator/build'
import {
  buildModuleGraph,
  jsStaticImports,
  jsUrlImports,
  resolveSpecifier,
} from '../../engine/simulator/graph'
import { configAliases } from '../../engine/config/viteConfig'
import { configBase } from '../../engine/terminal/terminal'
import type { ProjectSnapshot } from '../../engine/types'
import { entrySize, mkdir, readText, writeText } from '../../engine/vfs/vfs'

const IMAGE = /\.(png|jpe?g|gif|webp|avif|svg)$/i

export type ImageWay = 'import' | 'new-url' | 'query' | 'html' | 'css' | 'public' | 'unused'

export interface ImageDestination {
  path: string
  bytes: number
  ways: ImageWay[]
  /** Archivos en dist/ (vacío si se incrusta o no se copia) */
  dist: { path: string; bytes: number }[]
  inlined: boolean
  /** Lleva hash en el nombre */
  hashed: boolean
}

/** Dónde acaba cada imagen del proyecto al construir, y cómo la usa el código */
export function imageDestinations(vfs: ProjectSnapshot): {
  rows: ImageDestination[]
  build: BuildResult
} {
  const build = simulateBuild(vfs, { base: configBase(vfs) })
  const graph = buildModuleGraph(vfs)
  const ways = new Map<string, Set<ImageWay>>()
  const add = (p: string, w: ImageWay) => ways.set(p, (ways.get(p) ?? new Set()).add(w))
  for (const p of graph.order) {
    const node = graph.nodes[p]!
    if (node.kind === 'html') node.imports.forEach((i) => add(i, 'html'))
    if (node.kind === 'css') node.imports.forEach((i) => add(i, 'css'))
    if (node.kind !== 'js') continue
    const code = readText(vfs, p) ?? ''
    for (const spec of jsStaticImports(code)) {
      const r = resolveSpecifier(p, spec, configAliases(vfs))
      if (r) add(r, spec.includes('?') ? 'query' : 'import')
    }
    for (const spec of jsUrlImports(code)) {
      const r = resolveSpecifier(p, spec, configAliases(vfs))
      if (r) add(r, 'new-url')
    }
  }
  const rows: ImageDestination[] = []
  for (const [path, entry] of Object.entries(vfs)) {
    if (entry.kind === 'dir' || !IMAGE.test(path)) continue
    if (!path.startsWith('src/') && !path.startsWith('public/')) continue
    const bytes = entrySize(entry)
    if (path.startsWith('public/')) {
      const target = `dist/${path.slice('public/'.length)}`
      rows.push({
        path,
        bytes,
        ways: ['public'],
        dist: build.dist[target] ? [{ path: target, bytes: entrySize(build.dist[target]) }] : [],
        inlined: false,
        hashed: false,
      })
      continue
    }
    const w = [...(ways.get(path) ?? [])]
    const files = [
      ...(build.renamed[path] ? [build.renamed[path]!] : []),
      ...build.imageVariants.filter((v) => v.source === path).flatMap((v) => v.files),
    ].filter((f, i, all) => all.indexOf(f) === i && build.dist[f])
    rows.push({
      path,
      bytes,
      ways: w.length > 0 ? w : ['unused'],
      dist: files.map((f) => ({ path: f, bytes: entrySize(build.dist[f]) })),
      inlined: w.length > 0 && files.length === 0 && bytes < ASSETS_INLINE_LIMIT,
      hashed: true,
    })
  }
  rows.sort((a, b) => Number(a.path.startsWith('public/')) - Number(b.path.startsWith('public/')))
  return { rows, build }
}

// ---------------------------------------------------------------------------
// Lección 25: el mismo proyecto con tres configuraciones del optimizador

export interface OptimizerScenario {
  id: 'none' | 'lossless' | 'q75'
  label: string
  code: string
  images: { path: string; bytes: number }[]
  total: number
  log: string[]
  /** Es la configuración que tiene ahora el proyecto */
  current: boolean
}

const OPTIMIZER_PACKAGES = ['vite-plugin-image-optimizer', 'sharp', 'svgo']

export function optimizerScenarios(vfs: ProjectSnapshot): OptimizerScenario[] {
  const base = configBase(vfs)
  const plugins = configPlugins(vfs)
  const own = plugins.optimizer
  const ownQuality = own?.formats.jpg?.quality ?? own?.formats.jpeg?.quality
  const keep = plugins.imagetools ? ['imagetools()'] : []
  const keepImport = plugins.imagetools ? ["import { imagetools } from 'vite-imagetools'"] : []
  const configs = [
    { id: 'none', label: 'Sin plugin', call: null },
    { id: 'lossless', label: 'ViteImageOptimizer()', call: 'ViteImageOptimizer()' },
    {
      id: 'q75',
      label: 'jpg: { quality: 75 }',
      call: 'ViteImageOptimizer({ jpg: { quality: 75 } })',
    },
  ] as const
  let virtual = vfs
  for (const p of [...OPTIMIZER_PACKAGES, 'vite-imagetools'])
    virtual = mkdir(virtual, `node_modules/${p}`)
  return configs.map((c) => {
    const imports = [
      "import { defineConfig } from 'vite'",
      ...keepImport,
      ...(c.call ? ["import { ViteImageOptimizer } from 'vite-plugin-image-optimizer'"] : []),
    ]
    const list = [...keep, ...(c.call ? [c.call] : [])]
    const code = `${imports.join('\n')}\n\nexport default defineConfig({\n  base: '${base}',${list.length ? `\n  plugins: [${list.join(', ')}],` : ''}\n})\n`
    const build = simulateBuild(writeText(virtual, 'vite.config.js', code), { base })
    const images = Object.entries(build.dist)
      .filter(([p, e]) => e.kind !== 'dir' && IMAGE.test(p))
      .map(([p, e]) => ({ path: p, bytes: entrySize(e) }))
      .sort((a, b) => a.path.localeCompare(b.path))
    return {
      id: c.id,
      label: c.label,
      code,
      images,
      total: images.reduce((s, i) => s + i.bytes, 0),
      log: build.pluginLog,
      current:
        c.id === 'none'
          ? !own
          : c.id === 'lossless'
            ? !!own && ownQuality === undefined
            : !!own && ownQuality === 75,
    }
  })
}

// ---------------------------------------------------------------------------
// Lección 26: comparador de formatos

export type CompareFormat = 'jpg' | 'webp' | 'avif'
export const COMPARE_QUALITIES = [30, 50, 75, 90] as const

export function formatSample(format: CompareFormat, quality: number) {
  return {
    /** Recorte real de 480×270 px dentro de la app */
    src: `curso/recorte-${format}-${quality}.${format}`,
    cropBytes: PORTADA_CROPS[format][quality]!,
    /** La portada entera (1600×900) con ese formato y calidad */
    fullBytes: PORTADA_QUALITY[format][quality]!,
  }
}

// ---------------------------------------------------------------------------
// Lección 27: qué imagen del srcset elige el navegador

export interface SrcsetCandidate {
  width: number
  bytes: number
}

/** Ancho que ocupa la imagen según sizes="(min-width: 48rem) 48rem, 100vw" (1rem = 16 px) */
export function slotWidth(viewport: number): number {
  return viewport >= 768 ? 768 : viewport
}

/**
 * Modelo simplificado de la elección: el navegador necesita ancho del hueco × densidad de
 * píxeles y toma el candidato más pequeño que llega; si ninguno llega, el más grande.
 */
export function pickCandidate(
  candidates: SrcsetCandidate[],
  viewport: number,
  dpr: number,
): { needed: number; chosen: SrcsetCandidate } {
  const needed = Math.round(slotWidth(viewport) * dpr)
  const sorted = [...candidates].sort((a, b) => a.width - b.width)
  const chosen = sorted.find((c) => c.width >= needed) ?? sorted.at(-1)!
  return { needed, chosen }
}
