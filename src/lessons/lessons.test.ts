/**
 * Test común a todas las lecciones (PROMPT §9): el reto se puede resolver desde
 * startState y la solución lleva exactamente a endState.
 */
import { describe, expect, it } from 'vitest'
import { applyActions, initialActionState } from '../engine/actions'
import { evaluateChallenge, type ChallengeAnswer } from '../engine/evaluator/evaluator'
import { resolveSnapshot } from '../engine/snapshots/resolve'
import { diffSnapshots } from '../engine/vfs/diff'
import { snapshotsEqual } from '../engine/vfs/vfs'
import { ALL_LESSON_DATA, lessonById } from '.'

describe.each(ALL_LESSON_DATA.map((l) => [l.id, l] as const))('lección %i', (_, lesson) => {
  const start = resolveSnapshot(lesson.startState, lessonById)
  const end = resolveSnapshot(lesson.endState, lessonById)
  const solved = applyActions(initialActionState(start), lesson.challenge.solution.actions)

  it('la solución lleva de startState a endState', () => {
    expect(diffSnapshots(end, solved.vfs)).toEqual({ added: [], removed: [], modified: [] })
    expect(snapshotsEqual(solved.vfs, end)).toBe(true)
  })

  it('el reto se supera con la solución', () => {
    const c = lesson.challenge
    const answer: ChallengeAnswer =
      c.type === 'terminal'
        ? { type: 'terminal', history: solved.history }
        : c.type === 'edit-file'
          ? { type: 'edit-file', vfs: solved.vfs, startVfs: start }
          : c.type === 'config'
            ? { type: 'config', vfs: solved.vfs }
            : c.type === 'arrange'
              ? { type: 'arrange', order: c.correctOrder }
              : { type: 'predict', choice: c.answer }
    expect(evaluateChallenge(c, answer).correct).toBe(true)
  })

  it('el reto no se supera sin hacer nada (puede fallar)', () => {
    const c = lesson.challenge
    if (c.type === 'arrange' || c.type === 'predict') return
    const answer: ChallengeAnswer =
      c.type === 'terminal'
        ? { type: 'terminal', history: [] }
        : c.type === 'edit-file'
          ? { type: 'edit-file', vfs: start, startVfs: start }
          : { type: 'config', vfs: start }
    expect(evaluateChallenge(c, answer).correct).toBe(false)
  })

  it('tiene los elementos de una misión', () => {
    expect(lesson.objective).not.toBe('')
    expect(lesson.steps.length).toBeGreaterThan(0)
    expect(lesson.challenge.hints).toHaveLength(3)
    expect(lesson.verification.length).toBeGreaterThan(0)
    for (const check of lesson.verification) {
      expect(check.answer).toBeLessThan(check.options.length)
      expect(check.hints).toHaveLength(3)
    }
    expect(lesson.presenter.minutes).toBeGreaterThan(0)
  })
})
