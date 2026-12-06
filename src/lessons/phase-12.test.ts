/**
 * Tests de la fase 12 (lecciones 40 a 45): includes y varias páginas.
 * phase-12.real.json guarda las salidas de builds reales de Vite 8.4.1 con
 * vite-plugin-html-inject 1.2.0 (6 dic 2026) para los mismos archivos de cada lección.
 */
import { describe, expect, it } from 'vitest'
import { applyActions, initialActionState } from '../engine/actions'
import { evaluateChallenge } from '../engine/evaluator/evaluator'
import { renderHtml } from '../engine/html/pages'
import { previewDocument } from '../engine/preview/previewDocument'
import { formatBuildOutput, simulateBuild } from '../engine/simulator/build'
import { hmrUpdate } from '../engine/simulator/simulator'
import { resolveSnapshot } from '../engine/snapshots/resolve'
import {
  loadCalls,
  navByPage,
  pageDuplication,
  pagesBuild,
  urlTable,
} from '../components/visuals/pageModels'
import { lessonById } from '.'
import { lesson41 } from './phase-12/lesson-41'
import { lesson43 } from './phase-12/lesson-43'
import real from './phase-12.real.json'
import { VITE_CONFIG_INPUT_OBJECT } from './shared/pagesProject'

const start = (id: number) => resolveSnapshot(lessonById(id)!.startState, lessonById)
const end = (id: number) => resolveSnapshot(lessonById(id)!.endState, lessonById)
type Vfs = ReturnType<typeof start>
const write = (vfs: Vfs, path: string, content: string) =>
  applyActions({ ...initialActionState(vfs) }, [{ type: 'write', path, content }]).vfs
const build = (vfs: Vfs) => simulateBuild(vfs, { base: '/mi-web/' })
const text = (vfs: Vfs, p: string) => {
  const e = vfs[p]
  return e?.kind === 'text' ? e.content : undefined
}

type Real = { sizes: string[]; html: Record<string, string>; css: string }
const REAL = real as Record<string, Real>
/** Sin hash ni gzip (el gzip de la simulación puede variar ±0,02 kB) */
const norm = (s: string) => s.replace(/-[\w-]{8}\./g, '-#.').replace(/ │ gzip:.*$/, '')
const pad = (s: string) => s.replace(/\s{2,}/g, ' ')

function expectRealBuild(vfs: Vfs, state: string) {
  const b = build(vfs)
  expect(b.ok).toBe(true)
  expect(b.jsApproximate).toBe(false)
  const lines = formatBuildOutput(b, 1).filter(
    (l) => /^✓ \d+ modules|^dist\/[^ ]+\s+\d/.test(l) && !/⭢|skipped/.test(l),
  )
  expect(lines.map((l) => pad(norm(l)))).toEqual(REAL[state]!.sizes.map((l) => pad(norm(l))))
  for (const [file, html] of Object.entries(REAL[state]!.html)) {
    expect(norm(text(b.dist as Vfs, `dist/${file}`) ?? '')).toBe(norm(html))
  }
  const css = Object.entries(b.dist).find(([p]) => p.endsWith('.css'))![1]
  expect(css).toEqual({ kind: 'text', content: REAL[state]!.css })
}

describe('fase 12', () => {
  it('lección 40: dev entrega servicios.html, pero el build solo construye index.html', () => {
    expectRealBuild(end(40), 's40')
    expect(Object.keys(build(end(40)).dist)).not.toContain('dist/servicios.html')
    const doc = previewDocument(end(40), 'dev', '/mi-web/servicios.html')
    expect(doc.page).toBe('servicios.html')
    expect(doc.fallback).toBe(false)
    expect(doc.html).toContain('<title>Servicios · Mi web</title>')
    const dup = pageDuplication(start(40))
    expect(dup.pages.map((p) => p.path)).toEqual(['index.html', 'servicios.html'])
    expect(dup.pages[1]!.repeated).toBeGreaterThan(15)
  })

  it('lección 41: los includes dan el mismo build que la Vite real', () => {
    expectRealBuild(end(41), 's41')
    const html = renderHtml(end(41), 'servicios.html').html
    expect(html).toContain('<nav class="menu" aria-label="Principal">')
    expect(html).not.toContain('<load')
    // Menos líneas repetidas que con la cabecera copiada
    const before = pageDuplication(end(40)).pages[1]!.repeated
    expect(pageDuplication(end(41)).pages[1]!.repeated).toBeLessThanOrEqual(before - 8)
  })

  it('lección 41: sin activar el plugin, <load /> llega tal cual y el reto no se supera', () => {
    const vfs = write(
      end(41),
      'vite.config.js',
      text(end(40), 'vite.config.js')!.replace('base:', 'base:'),
    )
    expect(renderHtml(vfs, 'index.html').html).toContain(
      '<load src="src/partials/cabecera.html" />',
    )
    const r = evaluateChallenge(lesson41.challenge, { type: 'edit-file', vfs, startVfs: start(41) })
    expect(r.correct).toBe(false)
  })

  it('lección 41: una ruta mal escrita da el error real del plugin en dev y en el build', () => {
    const vfs = write(
      end(41),
      'servicios.html',
      text(end(41), 'servicios.html')!.replace('partials/pie.html', 'partials/pies.html'),
    )
    const doc = previewDocument(vfs, 'dev', '/mi-web/servicios.html')
    expect(doc.notes[0]).toBe(
      "500 · injectHTML: ENOENT: no such file or directory, open '…/src/partials/pies.html'",
    )
    // El build solo procesa servicios.html si está en input (desde la lección 43)
    expect(build(vfs).ok).toBe(true)
    const withInput = write(vfs, 'vite.config.js', text(end(43), 'vite.config.js')!)
    const out = formatBuildOutput(build(withInput), 1)
    expect(out).toContain('✗ Build failed')
    expect(out).toContain('[plugin vite:build-html] …/servicios.html')
    expect(out.at(-1)).toBe(
      "Error: injectHTML: ENOENT: no such file or directory, open '…/src/partials/pies.html'",
    )
  })

  it('lección 41: cambiar un include recarga la página; sin el plugin, no pasa nada', () => {
    expect(hmrUpdate(end(41), 'src/partials/cabecera.html')).toBe('full-reload')
    expect(hmrUpdate(end(40), 'servicios.html')).toBe('full-reload')
    const withoutPlugin = write(end(41), 'vite.config.js', text(end(40), 'vite.config.js')!)
    expect(hmrUpdate(withoutPlugin, 'src/partials/cabecera.html')).toBe('none')
  })

  it('lección 42: un componente con argumentos', () => {
    expectRealBuild(end(42), 's42')
    const calls = loadCalls(end(42), 'servicios.html').filter((c) =>
      c.src.includes('servicio.html'),
    )
    expect(calls).toHaveLength(3)
    expect(calls[1]!.args).toEqual([
      ['titulo', 'Formación'],
      ['texto', 'Cursos prácticos de Vite.'],
    ])
    expect(calls[1]!.output).toBe(
      '<li class="servicio">\n  <h3>Formación</h3>\n  <p>Cursos prácticos de Vite.</p>\n</li>\n',
    )
    // Sin un argumento, el hueco se queda tal cual
    const vfs = write(
      end(42),
      'servicios.html',
      text(end(42), 'servicios.html')!.replace(' texto="Cursos prácticos de Vite."', ''),
    )
    expect(renderHtml(vfs, 'servicios.html').html).toContain('<p>{=$texto}</p>')
  })

  it('lección 43: sin input, preview responde con la portada; con input, dos páginas', () => {
    const before = applyActions(initialActionState(start(43)), [
      { type: 'command', input: 'npm run build' },
    ]).vfs
    const doc = previewDocument(before, 'preview', '/mi-web/servicios.html')
    expect(doc.fallback).toBe(true)
    expect(doc.page).toBe('index.html')
    expect(doc.notes[0]).toContain('En GitHub Pages sería un error 404')
    const r = evaluateChallenge(lesson43.challenge, {
      type: 'edit-file',
      vfs: before,
      startVfs: start(43),
    })
    expect(r.correct).toBe(false)

    expectRealBuild(end(43), 's43')
    const after = previewDocument(end(43), 'preview', '/mi-web/servicios.html')
    expect(after.fallback).toBe(false)
    expect(after.html).toContain('<title>Servicios · Mi web</title>')
  })

  it('lección 43: el objeto con resolve() da el mismo build, con la entrada llamada main', () => {
    expectRealBuild(write(end(42), 'vite.config.js', VITE_CONFIG_INPUT_OBJECT), 's43obj')
  })

  it('lección 43: la visual cuenta lo que se descarga al cambiar de página', () => {
    const r = pagesBuild(end(43))
    expect(r.pages.map((p) => p.dist)).toEqual(['dist/index.html', 'dist/servicios.html'])
    expect(r.navigation!.download[0]).toBe('servicios.html')
    expect(r.navigation!.download[1]).toMatch(/servicios-[\w-]{8}\.js$/)
    expect(r.navigation!.cached).toHaveLength(2)
    expect(r.navigation!.cached.every((f) => /utilidades-[\w-]{8}\.(js|css)$/.test(f))).toBe(true)
    expect(pagesBuild(end(42)).pages[1]!.dist).toBeNull()
  })

  it('lección 43: un input con una página que no existe da el error real', () => {
    const vfs = write(
      end(43),
      'vite.config.js',
      text(end(43), 'vite.config.js')!.replace("'servicios.html'", "'servicio.html'"),
    )
    expect(formatBuildOutput(build(vfs), 1).at(-1)).toBe(
      '[UNRESOLVED_ENTRY] Cannot resolve entry module servicio.html.',
    )
  })

  it('lección 44: servicios/index.html y %BASE_URL% en el menú', () => {
    expectRealBuild(end(44), 's44')
    const rows = urlTable(end(44))!
    const row = (u: string) => rows.find((r) => r.url === u)!
    expect(row('/mi-web/servicios/').preview).toEqual({
      file: 'servicios/index.html',
      fallback: false,
    })
    expect(row('/mi-web/servicios').preview.fallback).toBe(true)
    expect(row('/mi-web/servicios').pages.status).toBe(301)
    const doc = previewDocument(end(44), 'dev', '/mi-web/servicios/')
    expect(doc.page).toBe('servicios/index.html')
    expect(doc.html).toContain('<a href="/mi-web/servicios/">Servicios</a>')
  })

  it('lección 45: aria-current en cada página, como en el build real', () => {
    expectRealBuild(end(45), 's45')
    const navs = navByPage(end(45))
    expect(navs.map((n) => n.links.filter((l) => l.current === 'page').map((l) => l.text))).toEqual(
      [['Inicio'], ['Servicios']],
    )
    expect(navs[1]!.links[0]!.current).toBe('false')
  })
})
