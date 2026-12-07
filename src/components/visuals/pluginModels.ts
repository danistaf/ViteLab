/**
 * Modelos de las visuales de la fase 10 (plugins). Todo sale de ejecuciones reales de
 * Vite 8.4.1 (src/content/pluginFiles.ts); aquí solo se ordena para enseñarlo.
 */
import {
  BUNDLE_STATS,
  LEGACY_BUILD_LOG,
  MODERN_BUILD_LOG,
  PROJECT_PLUGIN_HOOKS,
  type BundleChunk,
  type BundleData,
} from '../../content/pluginFiles'
import { inlinePlugins, visualizerOptions } from '../../engine/config/plugins'
import { configPlugins } from '../../engine/images/images'
import { htmlInjectOptions } from '../../engine/html/pages'
import type { ProjectSnapshot } from '../../engine/types'

export interface ProjectPlugin {
  name: string
  enforce?: 'pre' | 'post'
  apply?: 'build' | 'serve'
  /** Hooks conocidos; null si no se capturaron (no se inventan) */
  hooks: string[] | null
  own: boolean
}

/** Plugins que usa el proyecto, en el orden en que Vite los llama: pre, normales y post */
export function projectPlugins(vfs: ProjectSnapshot): ProjectPlugin[] {
  const found: ProjectPlugin[] = []
  const known = (pkg: string): ProjectPlugin => {
    const p = PROJECT_PLUGIN_HOOKS.find((x) => x.pkg === pkg)!
    return { name: p.name, enforce: p.enforce, apply: p.apply, hooks: p.hooks, own: false }
  }
  const images = configPlugins(vfs)
  if (images.imagetools) found.push(known('vite-imagetools'))
  if (images.optimizer) found.push(known('vite-plugin-image-optimizer'))
  if (htmlInjectOptions(vfs)) found.push(known('vite-plugin-html-inject'))
  for (const p of inlinePlugins(vfs)) {
    found.push({ name: p.name, apply: p.apply, hooks: p.hooks, own: true })
  }
  if (visualizerOptions(vfs)) {
    found.push({ name: 'visualizer', hooks: null, own: false })
  }
  const rank = (p: ProjectPlugin) => (p.enforce === 'pre' ? 0 : p.enforce === 'post' ? 2 : 1)
  return found
    .map((p, i) => ({ p, i }))
    .sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i)
    .map((x) => x.p)
}

export type PipelineRow =
  { kind: 'hook'; hook: string; text: string; detail?: string } | { kind: 'log'; text: string }

/** El orden real de un build (Vite 8.4.1, con un plugin que escribe en cada hook) */
export const BUILD_PIPELINE: PipelineRow[] = [
  {
    kind: 'hook',
    hook: 'config',
    text: 'Puede cambiar la configuración antes de que Vite la cierre.',
  },
  {
    kind: 'hook',
    hook: 'configResolved',
    text: 'Lee la configuración final (command build, mode production).',
  },
  { kind: 'log', text: 'vite v8.4.1 building client environment for production...' },
  { kind: 'hook', hook: 'options', text: 'Puede cambiar las opciones de Rolldown.' },
  { kind: 'hook', hook: 'buildStart', text: 'Empieza el build: una vez.' },
  { kind: 'log', text: 'transforming...' },
  {
    kind: 'hook',
    hook: 'load',
    text: 'Una vez por módulo: devuelve su contenido.',
    detail:
      'main.js, contacto.js, utilidades.js, style.css… Para portada.jpg lo devuelve vite-imagetools, así que los siguientes plugins no reciben load.',
  },
  {
    kind: 'hook',
    hook: 'transform',
    text: 'Una vez por módulo: puede cambiar su código.',
    detail:
      'También para portada.jpg?w=480;960;1600&format=webp&as=srcset: cada consulta es un módulo.',
  },
  { kind: 'hook', hook: 'buildEnd', text: 'Ya están todos los módulos.' },
  { kind: 'log', text: '✓ 10 modules transformed.' },
  { kind: 'hook', hook: 'renderStart', text: 'Empieza a escribir los archivos de salida.' },
  {
    kind: 'hook',
    hook: 'renderChunk',
    text: 'Una vez por archivo JS: index y contacto.',
    detail: 'El nombre todavía no tiene el hash: assets/index-!~{000}~.js.',
  },
  { kind: 'log', text: 'rendering chunks...' },
  {
    kind: 'hook',
    hook: 'generateBundle',
    text: 'Recibe la lista completa de archivos (8) antes de escribirlos.',
  },
  {
    kind: 'hook',
    hook: 'transformIndexHtml',
    text: 'Puede cambiar index.html (hook propio de Vite).',
  },
  { kind: 'hook', hook: 'writeBundle', text: 'Los archivos ya están en dist/.' },
  { kind: 'log', text: 'computing gzip size...' },
  { kind: 'log', text: 'dist/… (el informe de pesos)' },
  { kind: 'log', text: '✓ built in 1.35s' },
  { kind: 'hook', hook: 'closeBundle', text: 'Último hook: el build ha terminado.' },
]

/** npm run dev: los hooks de arranque y, después, los de cada petición del navegador */
export const DEV_PIPELINE: PipelineRow[] = [
  { kind: 'hook', hook: 'config', text: 'Igual que en el build.' },
  { kind: 'hook', hook: 'configResolved', text: 'command serve, mode development.' },
  { kind: 'hook', hook: 'options', text: 'Vite lo llamó dos veces.' },
  {
    kind: 'hook',
    hook: 'configureServer',
    text: 'Puede añadir rutas al servidor de desarrollo (hook propio de Vite).',
  },
  { kind: 'hook', hook: 'buildStart', text: 'También en dev, aunque no se construya nada.' },
  { kind: 'log', text: 'VITE v8.4.1  ready in … ms' },
  { kind: 'hook', hook: 'transformIndexHtml', text: 'Cuando el navegador pide /.' },
  {
    kind: 'hook',
    hook: 'load',
    text: 'Cuando el navegador pide cada módulo, no antes.',
    detail: 'contacto.js no aparece hasta que se pulsa Contacto: se carga con import().',
  },
  { kind: 'hook', hook: 'transform', text: 'Cuando el navegador pide cada módulo.' },
]

/** Plugins del proyecto que tienen ese hook (los de hooks desconocidos no se muestran) */
export function pluginsOnHook(plugins: ProjectPlugin[], hook: string, command: 'build' | 'serve') {
  return plugins.filter((p) => p.hooks?.includes(hook) && (!p.apply || p.apply === command))
}

/** Líneas del informe de JS, CSS y HTML (sin las imágenes, que no cambian) */
function codeLines(log: string[]): string[] {
  return log.filter((l) => /^dist\/(index\.html|assets\/.*\.(js|css)) /.test(l))
}

export const LEGACY_VIEW = {
  modern: codeLines(MODERN_BUILD_LOG),
  legacy: codeLines(LEGACY_BUILD_LOG),
  /** plugin-legacy hace dos pasadas: «transforming…» aparece dos veces */
  passes: LEGACY_BUILD_LOG.filter((l) => l === 'transforming...').length,
}

export type BundleDatasetId = keyof typeof BUNDLE_STATS

export const BUNDLE_DATASETS: { id: BundleDatasetId; label: string; note: string }[] = [
  { id: 'proyecto', label: 'Tu proyecto', note: 'El proyecto de la lección 35, tal cual.' },
  {
    id: 'lodash',
    label: "Con debounce de 'lodash'",
    note: "Ejemplo: main.js con import debounce from 'lodash'.",
  },
  {
    id: 'lodashEs',
    label: "Con debounce de 'lodash-es'",
    note: "Ejemplo: main.js con import { debounce } from 'lodash-es'.",
  },
]

export interface TreeCell {
  id: string
  group: string
  value: number
  x: number
  y: number
  w: number
  h: number
}

/** Paquete o carpeta de un módulo, para colorearlo */
export function moduleGroup(id: string): string {
  if (id.startsWith('lodash-es/')) return 'lodash-es'
  if (id.startsWith('lodash/')) return 'lodash'
  if (id.startsWith('vite/') || id.startsWith('rolldown/')) return 'Vite y Rolldown'
  return 'tu código'
}

/** Treemap «squarified»: rectángulos en porcentajes de un área de ancho w y alto h */
export function squarify(items: { id: string; value: number }[], w = 100, h = 60): TreeCell[] {
  const sorted = items.filter((i) => i.value > 0).sort((a, b) => b.value - a.value)
  const total = sorted.reduce((s, i) => s + i.value, 0)
  const cells: TreeCell[] = []
  if (total === 0) return cells
  const scale = (w * h) / total
  let rest = sorted.map((i) => ({ ...i, area: i.value * scale }))
  let x = 0
  let y = 0
  let width = w
  let height = h
  const worst = (row: { area: number }[], side: number) => {
    const s = row.reduce((a, r) => a + r.area, 0)
    const max = Math.max(...row.map((r) => r.area))
    const min = Math.min(...row.map((r) => r.area))
    return Math.max((side * side * max) / (s * s), (s * s) / (side * side * min))
  }
  while (rest.length > 0) {
    const side = Math.min(width, height)
    const row = [rest[0]!]
    let i = 1
    while (i < rest.length && worst([...row, rest[i]!], side) <= worst(row, side)) {
      row.push(rest[i]!)
      i++
    }
    rest = rest.slice(i)
    const sum = row.reduce((a, r) => a + r.area, 0)
    if (width >= height) {
      const colW = sum / height
      let cy = y
      for (const r of row) {
        const ch = r.area / colW
        cells.push({ id: r.id, group: moduleGroup(r.id), value: r.value, x, y: cy, w: colW, h: ch })
        cy += ch
      }
      x += colW
      width -= colW
    } else {
      const rowH = sum / width
      let cx = x
      for (const r of row) {
        const cw = r.area / rowH
        cells.push({ id: r.id, group: moduleGroup(r.id), value: r.value, x: cx, y, w: cw, h: rowH })
        cx += cw
      }
      y += rowH
      height -= rowH
    }
  }
  return cells
}

export type Measure = 'rendered' | 'gzip'

/** Módulos del fragmento con su peso; los de lodash-es se pueden agrupar en uno */
export function chunkItems(chunk: BundleChunk, measure: Measure) {
  return chunk.modules.map((m) => ({ id: m.id, value: m[measure] }))
}

/** Peso por grupo (tu código, vite, lodash…) de todo el JS */
export function groupTotals(data: BundleData, measure: Measure) {
  const totals = new Map<string, number>()
  for (const c of data.chunks) {
    for (const m of c.modules) {
      const g = moduleGroup(m.id)
      totals.set(g, (totals.get(g) ?? 0) + m[measure])
    }
  }
  return [...totals.entries()].sort((a, b) => b[1] - a[1])
}
