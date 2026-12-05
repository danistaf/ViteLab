/**
 * Tests del proyecto del curso (lecciones 2 a 8): coherencia entre lecciones,
 * estructura definitiva y caminos alternativos del alumno.
 */
import { describe, expect, it } from 'vitest'
import { distStatus, meetsViteRequirement } from '../components/visuals/models'
import { applyActions, initialActionState } from '../engine/actions'
import { evaluateChallenge } from '../engine/evaluator/evaluator'
import { buildModuleGraph } from '../engine/simulator/graph'
import { resolveSnapshot } from '../engine/snapshots/resolve'
import { isDir, isFile } from '../engine/vfs/vfs'
import { lessonById } from '.'
import { lesson03 } from './phase-02/lesson-03'
import { lesson04 } from './phase-02/lesson-04'
import { lesson07 } from './phase-03/lesson-07'

const start = (id: number) => resolveSnapshot(lessonById(id)!.startState, lessonById)
const end = (id: number) => resolveSnapshot(lessonById(id)!.endState, lessonById)

describe('proyecto del curso', () => {
  it('cada lección empieza donde terminó la anterior (salvo los cambios que explica)', () => {
    expect(start(4)).not.toEqual(end(3))
    expect(start(6)).toEqual(end(5))
    expect(start(7)).toEqual(end(6))
  })

  it('desde la lección 4 se mantiene la estructura definitiva', () => {
    for (const id of [4, 5, 6, 7, 8]) {
      const vfs = end(id)
      expect(isFile(vfs, 'index.html')).toBe(true)
      expect(isDir(vfs, 'public')).toBe(true)
      expect(isFile(vfs, 'src/css/style.css')).toBe(true)
      expect(isFile(vfs, 'src/js/main.js')).toBe(true)
      expect(isDir(vfs, 'src/assets/images')).toBe(true)
      expect(buildModuleGraph(vfs).broken).toEqual([])
    }
  })

  it('la lección 5 empieza con una ruta rota y termina sin ninguna', () => {
    expect(buildModuleGraph(start(5)).broken).toHaveLength(1)
    expect(buildModuleGraph(end(5)).broken).toHaveLength(0)
  })

  it('el CSS con hash de la demo de la lección 7 es el que genera el build', () => {
    const demo = lesson07.demo
    if (demo.type !== 'compare') throw new Error('demo inesperada')
    expect(end(7)[demo.right.filename!]).toEqual({ kind: 'text', content: demo.right.content })
  })

  it('el logo va a dist/assets con hash y el favicon conserva su nombre', () => {
    const dist = Object.keys(end(7)).filter((p) => p.startsWith('dist/'))
    expect(dist.some((p) => /^dist\/assets\/logo-[\w-]{8}\.png$/.test(p))).toBe(true)
    expect(dist).toContain('dist/favicon.svg')
  })

  it('la lección 8 empieza con dist/ desactualizado y termina al día', () => {
    expect(distStatus(end(6))).toBe('missing')
    expect(distStatus(start(8))).toBe('stale')
    expect(distStatus(end(8))).toBe('current')
  })
})

describe('caminos alternativos del alumno', () => {
  it('lección 3: crear con preguntas y npm i también vale', () => {
    const s = applyActions(initialActionState({}), [
      { type: 'command', input: 'npm create vite@latest mi-web' },
      { type: 'command', input: 'cd mi-web' },
      { type: 'command', input: 'npm i' },
    ])
    expect(
      evaluateChallenge(lesson03.challenge, { type: 'terminal', history: s.history }).correct,
    ).toBe(true)
    expect(s.vfs).toEqual(end(3))
  })

  it('lección 4: mover sin arreglar las rutas no supera el reto', () => {
    const s = start(4)
    const moved = applyActions(initialActionState(s), [
      { type: 'remove', path: 'src/counter.js' },
      { type: 'remove', path: 'src/assets' },
      { type: 'remove', path: 'public/icons.svg' },
      { type: 'move', from: 'src/main.js', to: 'src/js/main.js' },
      { type: 'move', from: 'src/style.css', to: 'src/css/style.css' },
      { type: 'mkdir', path: 'src/assets/images' },
    ])
    const r = evaluateChallenge(lesson04.challenge, {
      type: 'edit-file',
      vfs: moved.vfs,
      startVfs: s,
    })
    expect(r.correct).toBe(false)
    expect(r.message).toMatch(/rutas que no existen/)
  })

  it('lección 4: el primer fallo dice qué resto de la plantilla queda', () => {
    const s = start(4)
    const r = evaluateChallenge(lesson04.challenge, { type: 'edit-file', vfs: s, startVfs: s })
    expect(r.message).toBe('Todavía existe src/counter.js.')
  })
})

describe('comprobador de Node (lección 2)', () => {
  it.each([
    ['v18.20.8', false],
    ['v20.11.1', false],
    ['v20.19.0', true],
    ['v21.7.3', false],
    ['v22.11.0', false],
    ['v22.12.0', true],
    ['v22.14.0', true],
    ['v24.11.1', true],
  ])('%s → %s', (v, ok) => expect(meetsViteRequirement(v)).toBe(ok))
})
