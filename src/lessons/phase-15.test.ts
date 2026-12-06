/**
 * Tests de la fase 15 (lecciones 55 a 58): proyecto final.
 * phase-15.real.json guarda las salidas de builds reales de Vite 8.4.1 con
 * vite-plugin-html-inject 1.2.0 (6 dic 2026) para los mismos archivos de cada lección.
 */
import { describe, expect, it } from 'vitest'
import { applyActions, initialActionState } from '../engine/actions'
import { proChecklist } from '../engine/checklist/checklist'
import { evaluateChallenge } from '../engine/evaluator/evaluator'
import { previewDocument } from '../engine/preview/previewDocument'
import { formatBuildOutput, simulateBuild } from '../engine/simulator/build'
import { resolveSnapshot } from '../engine/snapshots/resolve'
import { buildAudit, publishFlow } from '../components/visuals/finalModels'
import { navByPage } from '../components/visuals/pageModels'
import { lessonById } from '.'
import { lesson55 } from './phase-15/lesson-55'
import { lesson58 } from './phase-15/lesson-58'
import real from './phase-15.real.json'

const start = (id: number) => resolveSnapshot(lessonById(id)!.startState, lessonById)
const end = (id: number) => resolveSnapshot(lessonById(id)!.endState, lessonById)
type Vfs = ReturnType<typeof start>
const run = (vfs: Vfs, ...actions: Parameters<typeof applyActions>[1]) =>
  applyActions({ ...initialActionState(vfs) }, actions).vfs
const write = (vfs: Vfs, path: string, content: string) =>
  run(vfs, { type: 'write', path, content })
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
  return b
}

describe('fase 15', () => {
  it('lección 55: al empezar, el build de dos páginas coincide con el real (10 módulos)', () => {
    expectRealBuild(start(55), 's55a')
  })

  it('lección 55: con contacto.html, tres páginas como en el build real', () => {
    const b = expectRealBuild(end(55), 's55')
    const contacto = b.jsChunks.find((c) => c.page === 'contacto.html')!
    expect(contacto.modules).toEqual(['src/js/contacto.js', 'src/js/pagina-contacto.js'])
    expect(b.jsChunks.some((c) => c.lazy)).toBe(false)
    expect(navByPage(end(55)).map((n) => n.links.find((l) => l.current === 'page')?.text)).toEqual([
      'Inicio',
      'Contacto',
      'Servicios',
    ])
  })

  it('lección 55: sin input, Contacto en preview enseña la portada y el reto no se supera', () => {
    const vfs = run(
      write(
        write(start(55), 'contacto.html', text(end(55), 'contacto.html')!),
        'src/partials/cabecera.html',
        text(end(55), 'src/partials/cabecera.html')!,
      ),
      { type: 'command', input: 'npm run build' },
    )
    const doc = previewDocument(vfs, 'preview', '/mi-web/contacto.html')
    expect(doc.fallback).toBe(true)
    const r = evaluateChallenge(lesson55.challenge, {
      type: 'edit-file',
      vfs,
      startVfs: start(55),
    })
    expect(r.correct).toBe(false)
    expect(proChecklist(vfs).find((i) => i.id === 'inputs')!.ok).toBe(false)
  })

  it('lección 56: la auditoría del build explica cada archivo y lo que descarga cada página', () => {
    const audit = buildAudit(end(56))
    expect(audit.ok).toBe(true)
    const row = (re: RegExp) => audit.rows.find((r) => re.test(r.file))!
    expect(row(/contacto-.+\.js$/).what).toContain('Entrada de contacto.html')
    expect(row(/utilidades-.+\.js$/).what).toContain('Común')
    expect(row(/logo-.+\.png$/).what).toContain('−66 %')
    expect(row(/favicon\.svg$/).kind).toBe('public')
    expect(audit.pages.map((p) => p.page)).toEqual([
      'index.html',
      'servicios.html',
      'contacto.html',
    ])
    const contacto = audit.pages[2]!
    expect(contacto.newFiles.map((f) => f.replace(/-[\w-]{8}\./, '-#.'))).toEqual([
      'dist/contacto.html',
      'dist/assets/contacto-#.js',
    ])
    expect(audit.css.dist).toBeLessThan(audit.css.source)
  })

  it('lección 57: la web publicada es la de la lección 11 hasta el push', () => {
    const before = publishFlow(start(57))
    expect(before.published!.workflow).toBe(false)
    expect(before.published!.pages).toEqual(['index.html'])
    expect(before.pending).toContain('contacto.html')
    const after = publishFlow(end(57))
    expect(after.pending).toEqual([])
    expect(after.unpushed).toEqual([])
    expect(after.published!.workflow).toBe(true)
    expect(after.published!.pages).toEqual(['index.html', 'servicios.html', 'contacto.html'])
    // Commit sin push: lo publicado no cambia
    const committed = run(
      start(57),
      { type: 'command', input: 'git add .' },
      { type: 'command', input: 'git commit -m "feat: web"' },
    )
    expect(publishFlow(committed).unpushed).toHaveLength(1)
    expect(publishFlow(committed).published!.pages).toEqual(['index.html'])
  })

  it('lección 58: dos puntos en rojo al empezar y todo en verde al terminar', () => {
    const failing = proChecklist(start(58)).filter((i) => !i.ok)
    expect(failing.map((i) => i.id)).toEqual(['head', 'not-found'])
    expect(failing[0]!.detail).toContain('index.html: falta <meta name="description">')
    expect(proChecklist(end(58)).every((i) => i.ok)).toBe(true)
  })

  it('lección 58: con las descripciones y la 404, el build coincide con el real', () => {
    const b = expectRealBuild(end(58), 's58')
    expect(text(b.dist as Vfs, 'dist/404.html')).toBe(text(end(58), 'public/404.html'))
  })

  it('lección 58: sin commit y push, el reto no se supera', () => {
    const edited = lesson58.challenge.solution.actions.filter((a) => a.type === 'write')
    const vfs = run(start(58), ...edited)
    const r = evaluateChallenge(lesson58.challenge, { type: 'edit-file', vfs, startVfs: start(58) })
    expect(r.correct).toBe(false)
    expect(
      proChecklist(vfs)
        .filter((i) => !i.ok)
        .map((i) => i.id),
    ).toEqual(['published'])
  })

  it('lista profesional: detecta base, input y títulos repetidos', () => {
    const vfs = end(58)
    const noBase = write(
      vfs,
      'vite.config.js',
      text(vfs, 'vite.config.js')!.replace("base: '/mi-web/',\n", ''),
    )
    expect(proChecklist(noBase).find((i) => i.id === 'base')!.ok).toBe(false)
    const sameTitle = write(
      vfs,
      'contacto.html',
      text(vfs, 'contacto.html')!.replace('Contacto · Mi web', 'Mi web'),
    )
    expect(proChecklist(sameTitle).find((i) => i.id === 'head')!.detail).toContain(
      'contacto.html: <title> repetido',
    )
  })
})
