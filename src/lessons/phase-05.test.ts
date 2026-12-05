/**
 * Tests de la fase 5 (lecciones 12 a 14): publicar dist/, la opción base y GitHub Actions.
 */
import { describe, expect, it } from 'vitest'
import { pagesRequests } from '../components/visuals/models'
import { applyActions, initialActionState } from '../engine/actions'
import { evaluateChallenge } from '../engine/evaluator/evaluator'
import { previewDocument } from '../engine/preview/previewDocument'
import { resolveSnapshot } from '../engine/snapshots/resolve'
import { isFile, readText } from '../engine/vfs/vfs'
import { lessonById } from '.'
import { lesson13 } from './phase-05/lesson-13'
import { VITE_CONFIG_PAGES } from './shared/projects'

const start = (id: number) => resolveSnapshot(lessonById(id)!.startState, lessonById)
const end = (id: number) => resolveSnapshot(lessonById(id)!.endState, lessonById)

const run = (vfs: ReturnType<typeof start>, actions: Parameters<typeof applyActions>[1]) =>
  applyActions({ ...initialActionState(vfs) }, actions).vfs

describe('fase 5', () => {
  it('la lección 12 empieza con un dist/ sin menú y termina con él', () => {
    expect(readText(start(12), 'dist/index.html')).not.toContain('<nav')
    expect(readText(end(12), 'dist/index.html')).toContain('<nav')
  })

  it('sin base, GitHub Pages responde 404 a los recursos; con base, 200', () => {
    expect(pagesRequests(start(13), 'mi-web').some((r) => r.status === 404)).toBe(true)
    const rows = pagesRequests(end(13), 'mi-web')
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.every((r) => r.status === 200)).toBe(true)
  })

  it('la vista previa de producción respeta la base', () => {
    const doc = previewDocument(end(13), 'preview')
    expect(doc.notes).toEqual([])
    expect(doc.html).toContain('<nav')
  })

  it('lección 13: escribir la base sin volver a hacer build no basta', () => {
    const s = start(13)
    const written = run(s, [{ type: 'write', path: 'vite.config.js', content: VITE_CONFIG_PAGES }])
    const r = evaluateChallenge(lesson13.challenge, {
      type: 'edit-file',
      vfs: written,
      startVfs: s,
    })
    expect(r.correct).toBe(false)
    expect(r.message).toMatch(/build/)
    const built = run(written, [{ type: 'command', input: 'npm run build' }])
    expect(
      evaluateChallenge(lesson13.challenge, { type: 'edit-file', vfs: built, startVfs: s }).correct,
    ).toBe(true)
  })

  it('lección 13: una base sin barras no vale', () => {
    const s = start(13)
    const vfs = run(s, [
      { type: 'write', path: 'vite.config.js', content: "export default { base: 'mi-web' }\n" },
      { type: 'command', input: 'npm run build' },
    ])
    expect(
      evaluateChallenge(lesson13.challenge, { type: 'edit-file', vfs, startVfs: s }).correct,
    ).toBe(false)
  })

  it('la lección 14 termina con el workflow en .github/workflows', () => {
    const vfs = end(14)
    expect(isFile(vfs, '.github/workflows/deploy.yml')).toBe(true)
    expect(readText(vfs, '.github/workflows/deploy.yml')).toContain("path: './dist'")
  })
})
