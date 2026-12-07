/**
 * Modelos de las visuales de la fase 11 (arquitectura y organización). Leen el proyecto del
 * alumno: el grafo de módulos, los nombres de los archivos y lo que hace cada módulo JS.
 */
import { buildModuleGraph } from '../../engine/simulator/graph'
import type { ProjectSnapshot } from '../../engine/types'
import { readText } from '../../engine/vfs/vfs'

export type Layer = 'entrada' | 'secciones' | 'utilidades' | 'estilos' | 'recursos' | 'página'

export interface ArchModule {
  path: string
  layer: Layer
  lines: number
  imports: { path: string; lazy: boolean }[]
  importers: string[]
}

export const LAYERS: { id: Layer; label: string; text: string }[] = [
  { id: 'página', label: 'Página', text: 'index.html: carga el JS de entrada.' },
  { id: 'entrada', label: 'Entrada', text: 'main.js: monta la página, sin detalles.' },
  { id: 'secciones', label: 'Secciones', text: 'Una parte de la página por archivo.' },
  { id: 'utilidades', label: 'Utilidades', text: 'Funciones sin DOM, fáciles de probar.' },
  { id: 'estilos', label: 'Estilos', text: 'CSS.' },
  { id: 'recursos', label: 'Recursos', text: 'Imágenes y otros archivos.' },
]

function layerOf(path: string, entries: Set<string>): Layer {
  if (path.endsWith('.html')) return 'página'
  if (entries.has(path)) return 'entrada'
  if (/\.(css|scss|sass)$/.test(path)) return 'estilos'
  if (!/\.(js|mjs|ts)$/.test(path)) return 'recursos'
  if (/\/secciones\//.test(path)) return 'secciones'
  if (/utilidades|utils|helpers/.test(path)) return 'utilidades'
  return 'secciones'
}

/** Módulos que alcanza index.html, agrupados por capa */
export function architecture(vfs: ProjectSnapshot): ArchModule[] {
  const graph = buildModuleGraph(vfs, 'index.html')
  const entries = new Set(
    (graph.nodes['index.html']?.imports ?? []).filter((p) => /\.(js|mjs|ts)$/.test(p)),
  )
  return graph.order.map((path) => {
    const n = graph.nodes[path]!
    const text = readText(vfs, path)
    return {
      path,
      layer: layerOf(path, entries),
      lines: text === undefined ? 0 : text.trimEnd().split('\n').length,
      imports: n.imports.map((p) => ({ path: p, lazy: n.dynamicImports.includes(p) })),
      importers: n.importers,
    }
  })
}

export interface NameCheck {
  name: string
  kind: 'archivo' | 'carpeta' | 'función' | 'clase CSS'
  ok: boolean
  problem?: string
  suggestion?: string
}

const ACCENTS = /[áéíóúüñÁÉÍÓÚÜÑ]/

/** Nombre en minúsculas con guiones, sin espacios ni acentos: «Pie De Página» → «pie-de-pagina» */
export function kebab(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase()
}

/** Archivos y carpetas fijados por herramientas: no se renombran */
const FIXED = /^(README\.md|LICENSE|CHANGELOG\.md|\..*)$/

function checkPathPart(part: string, kind: 'archivo' | 'carpeta'): NameCheck {
  const [base, ...rest] = part.split('.')
  const ext = rest.length ? `.${rest.join('.')}` : ''
  const problems: string[] = []
  if (/\s/.test(part)) problems.push('tiene espacios')
  if (ACCENTS.test(part)) problems.push('tiene acentos o ñ')
  if (/[A-Z]/.test(part)) problems.push('tiene mayúsculas')
  if (/_/.test(base ?? '')) problems.push('usa guiones bajos')
  const ok = problems.length === 0
  return {
    name: part,
    kind,
    ok,
    ...(ok
      ? {}
      : { problem: problems.join(', '), suggestion: `${kebab(base ?? '')}${ext.toLowerCase()}` }),
  }
}

/** Revisa los nombres del proyecto: archivos y carpetas de src/ y public/, funciones y clases */
export function namingReport(vfs: ProjectSnapshot): NameCheck[] {
  const seen = new Set<string>()
  const checks: NameCheck[] = []
  for (const [path, entry] of Object.entries(vfs)) {
    if (!/^(src|public)\//.test(path)) continue
    const parts = path.split('/')
    parts.forEach((part, i) => {
      const isLast = i === parts.length - 1
      const kind = isLast && entry.kind !== 'dir' ? 'archivo' : 'carpeta'
      const key = parts.slice(0, i + 1).join('/')
      if (i === 0 || seen.has(key) || FIXED.test(part)) return
      seen.add(key)
      checks.push({ ...checkPathPart(part, kind), name: key })
    })
    if (entry.kind !== 'text') continue
    if (/\.(js|mjs|ts)$/.test(path)) {
      for (const m of entry.content.matchAll(/export\s+(?:async\s+)?function\s+([\w$]+)/g)) {
        const name = m[1]!
        const ok = /^[a-z][a-zA-Z0-9]*$/.test(name)
        checks.push({
          name: `${name}() en ${path}`,
          kind: 'función',
          ok,
          ...(ok
            ? {}
            : {
                problem: 'no está en camelCase',
                suggestion: name[0]!.toLowerCase() + name.slice(1),
              }),
        })
      }
    }
    if (/\.(css|scss)$/.test(path)) {
      // Solo los selectores: se quitan los bloques de declaraciones (url(foto.png) no es una clase)
      const selectors = entry.content.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^{}]*\}/g, '')
      const classes = new Set([...selectors.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]!))
      for (const c of classes) {
        const ok = /^[a-z][a-z0-9-]*$/.test(c)
        checks.push({
          name: `.${c}`,
          kind: 'clase CSS',
          ok,
          ...(ok ? {} : { problem: 'usa mayúsculas o guiones bajos', suggestion: `.${kebab(c)}` }),
        })
      }
    }
  }
  return checks
}

export interface Responsibility {
  path: string
  lines: number
  dom: boolean
  env: boolean
  exports: string[]
  tested: boolean
  /** Cosas distintas que hace el módulo (para detectar archivos que hacen demasiado) */
  jobs: string[]
}

/** Qué hace cada módulo JS de src/ (sin contar las pruebas) */
export function responsibilities(vfs: ProjectSnapshot): Responsibility[] {
  const tests = Object.entries(vfs)
    .filter(([p, e]) => /\.(test|spec)\.js$/.test(p) && e.kind === 'text')
    .map(([p, e]) => ({ path: p, code: e.kind === 'text' ? e.content : '' }))
  return Object.entries(vfs)
    .filter(
      ([p, e]) => /^src\/.*\.js$/.test(p) && !/\.(test|spec)\.js$/.test(p) && e.kind === 'text',
    )
    .map(([path, e]) => {
      const code = e.kind === 'text' ? e.content : ''
      const file = path.split('/').pop()!
      const exports = [...code.matchAll(/export\s+(?:async\s+)?function\s+([\w$]+)/g)].map(
        (m) => m[1]!,
      )
      const jobs: string[] = []
      if (/innerHTML|textContent/.test(code)) jobs.push('pinta HTML')
      if (/addEventListener/.test(code)) jobs.push('escucha eventos')
      if (/import\.meta\.env/.test(code)) jobs.push('lee variables de entorno')
      if (/\bimport\s*\(/.test(code)) jobs.push('carga código bajo demanda')
      if (/console\.log/.test(code)) jobs.push('escribe en la consola')
      if (exports.length && !/document|window/.test(code)) jobs.push('calcula (sin DOM)')
      return {
        path,
        lines: code.trimEnd().split('\n').length,
        dom: /\bdocument\b|\bwindow\b/.test(code) || /innerHTML|textContent/.test(code),
        env: /import\.meta\.env/.test(code),
        exports,
        tested: tests.some((t) => t.code.includes(file.replace(/\.js$/, ''))),
        jobs,
      }
    })
    .sort((a, b) => a.path.localeCompare(b.path))
}
