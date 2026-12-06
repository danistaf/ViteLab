/**
 * Tests de la fase 7 (lecciones 20 a 23): JavaScript en el proyecto del curso.
 * Los tamaños y contenidos esperados salen de builds reales de Vite 8.4.1.
 */
import { describe, expect, it } from 'vitest'
import { labMainJs, MAIN_JS_L20, UTILIDADES_JS } from '../content/courseJs'
import { JS_BUILDS, TREE_SHAKING_LAB } from '../content/jsBuilds'
import { applyActions, initialActionState } from '../engine/actions'
import { evaluateChallenge } from '../engine/evaluator/evaluator'
import { jsFingerprint } from '../engine/js/bundle'
import { previewDocument } from '../engine/preview/previewDocument'
import { formatBuildOutput, simulateBuild } from '../engine/simulator/build'
import { devRequests } from '../engine/simulator/simulator'
import { resolveSnapshot } from '../engine/snapshots/resolve'
import { exportFates, jsReport, loadRows } from '../components/visuals/jsModels'
import { lessonById } from '.'
import { lesson20 } from './phase-07/lesson-20'
import { lesson23 } from './phase-07/lesson-23'

const start = (id: number) => resolveSnapshot(lessonById(id)!.startState, lessonById)
const end = (id: number) => resolveSnapshot(lessonById(id)!.endState, lessonById)
type Vfs = ReturnType<typeof start>
const write = (vfs: Vfs, path: string, content: string) =>
  applyActions({ ...initialActionState(vfs) }, [{ type: 'write', path, content }]).vfs
const build = (vfs: Vfs) => simulateBuild(vfs, { base: '/mi-web/' })
const text = (vfs: Vfs, p: string) => {
  const e = vfs[p]
  return e?.kind === 'text' ? e.content : ''
}
const sizes = (vfs: Vfs) =>
  formatBuildOutput(build(vfs), 100).filter((l) => /modules|dist\//.test(l))

describe('fase 7', () => {
  it('el build del final de la fase 6 coincide con el real (5 módulos, 0,78 kB)', () => {
    const lines = sizes(end(19))
    expect(lines[0]).toBe('✓ 5 modules transformed.')
    expect(lines.at(-1)).toMatch(/^dist\/assets\/index-[\w-]{8}\.js\s+0\.78 kB │ gzip: 0\.4\d kB$/)
    expect(build(end(19)).jsApproximate).toBe(false)
  })

  it('lección 20: sin el import la página no puede saludar; con él, el build es el real', () => {
    const r = evaluateChallenge(lesson20.challenge, {
      type: 'edit-file',
      vfs: start(20),
      startVfs: start(20),
    })
    expect(r.correct).toBe(false)
    const b = build(end(20))
    expect(b.jsApproximate).toBe(false)
    expect(b.modules).toBe(6)
    expect(sizes(end(20)).at(-1)).toMatch(/0\.95 kB/)
  })

  it('lección 20: el import escrito con otro estilo da el mismo build real', () => {
    const own = MAIN_JS_L20.replace(
      "import { saludar, anioActual } from './utilidades.js'",
      'import {anioActual, saludar} from "./utilidades.js";',
    )
    const vfs = write(start(20), 'src/js/main.js', own)
    const r = evaluateChallenge(lesson20.challenge, {
      type: 'edit-file',
      vfs,
      startVfs: start(20),
    })
    expect(r.correct).toBe(true)
    expect(build(vfs).jsApproximate).toBe(false)
  })

  it('lección 20: la vista previa recibe import.meta.env como en Vite', () => {
    const dev = previewDocument(end(20), 'dev').html
    const code = decodeURIComponent(dev)
    expect(code).toContain(
      'import.meta.env = {"BASE_URL": "/mi-web/", "DEV": true, "MODE": "development", "PROD": false, "SSR": false};',
    )
  })

  it('lección 21: el JS minificado sustituye MODE y quita el bloque DEV', () => {
    const r = jsReport(end(21))
    expect(r.approximate).toBe(false)
    expect(r.ownCode).toContain('Mi web · production')
    expect(r.ownCode).not.toContain('desarrollo')
    expect(r.unminified).toContain('// src/js/utilidades.js')
    expect(r.changes.join(' ')).toContain('formatearPrecio')
    expect(r.polyfillBytes).toBeGreaterThan(600)
  })

  it('lección 22: importar formatearPrecio sin usarla no cambia ni un byte del build', () => {
    const a = build(end(20)).jsChunks[0]!.path
    const b = build(start(22)).jsChunks[0]!.path
    expect(a).toBe(b)
    expect(exportFates(start(22), text(build(start(22)).dist as Vfs, b))).toEqual([
      { module: 'src/js/utilidades.js', name: 'saludar', kept: true },
      { module: 'src/js/utilidades.js', name: 'anioActual', kept: true },
      { module: 'src/js/utilidades.js', name: 'formatearPrecio', kept: false },
    ])
  })

  it('lección 22: el laboratorio usa el main.js de las capturas', () => {
    expect(TREE_SHAKING_LAB).toHaveLength(8)
    expect(TREE_SHAKING_LAB[0]!.main).toBe(labMainJs(0))
    expect(TREE_SHAKING_LAB[4]!.chunk).toContain('Intl.NumberFormat')
    expect(TREE_SHAKING_LAB[3]!.chunk).not.toContain('Intl.NumberFormat')
  })

  it('lección 23: con import estático todo va en un archivo (7 módulos, 1,26 kB)', () => {
    const lines = sizes(start(23))
    expect(lines[0]).toBe('✓ 7 modules transformed.')
    expect(lines.filter((l) => l.endsWith('.js') || /\.js\s/.test(l))).toHaveLength(1)
    expect(lines.at(-1)).toMatch(/1\.26 kB/)
    expect(loadRows(start(23)).rows.every((r) => r.when === 'open')).toBe(true)
  })

  it('lección 23: con import() hay un fragmento contacto-….js que llega al pulsar', () => {
    const vfs = end(23)
    const b = build(vfs)
    expect(b.jsApproximate).toBe(false)
    expect(b.modules).toBe(8)
    const lines = sizes(vfs)
    expect(lines.at(-2)).toMatch(/^dist\/assets\/contacto-[\w-]{8}\.js\s+0\.23 kB/)
    expect(lines.at(-1)).toMatch(/^dist\/assets\/index-[\w-]{8}\.js\s+2\.91 kB/)
    // El fragmento de entrada apunta al nombre con hash del fragmento de contacto
    const lazy = b.jsChunks.find((c) => c.lazy)!.path.split('/').at(-1)!
    expect(text(b.dist as Vfs, b.jsChunks[0]!.path)).toContain(`import(\`./${lazy}\`)`)
    expect(loadRows(vfs).rows.filter((r) => r.when === 'click')).toHaveLength(1)
    // En dev, contacto.js tampoco se pide al abrir la página
    const paths = devRequests(vfs).map((e) => (e as { path: string }).path)
    expect(paths).not.toContain('src/js/contacto.js')
  })

  it('lección 23: dejar el import estático no supera el reto', () => {
    const s = start(23)
    const both = text(s, 'src/js/main.js').replace(
      "document.querySelector('a[href=\"#contacto\"]').addEventListener('click', () => {",
      "document.querySelector('a[href=\"#contacto\"]').addEventListener('click', async () => {\n  await import('./contacto.js')",
    )
    const r = evaluateChallenge(lesson23.challenge, {
      type: 'edit-file',
      vfs: write(s, 'src/js/main.js', both),
      startVfs: s,
    })
    expect(r.correct).toBe(false)
  })

  it('la vista previa carga contacto.js con import() desde una URL data:', () => {
    const code = decodeURIComponent(previewDocument(end(23), 'dev').html)
    expect(code).toMatch(/import\("data:text\/javascript/)
  })

  it('las huellas no dependen de comentarios, espacios ni comillas', () => {
    expect(jsFingerprint(UTILIDADES_JS)).toBe(
      jsFingerprint(UTILIDADES_JS.replace(/\/\/.*\n/g, '').replaceAll("'", '"')),
    )
    expect(JS_BUILDS.every((b) => b.chunks.length >= 1)).toBe(true)
  })
})
