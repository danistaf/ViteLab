import { beforeEach, describe, expect, it } from 'vitest'
import {
  PROGRESS_SCHEMA_VERSION,
  PROGRESS_STORAGE_KEY,
  exportProgressJSON,
  migrateProgress,
  useProgressStore,
} from './progress'

describe('store de progreso', () => {
  beforeEach(() => useProgressStore.getState().resetProgress())

  it('marca una lección como superada una sola vez y guarda la fecha ISO', () => {
    const { completeLesson } = useProgressStore.getState()
    completeLesson(1)
    completeLesson(1)
    const s = useProgressStore.getState()
    expect(s.completed).toEqual([1])
    expect(s.metrics['1']?.completedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/)
  })

  it('cuenta intentos y pistas por lección', () => {
    const { recordAttempt, recordHint } = useProgressStore.getState()
    recordAttempt(3)
    recordAttempt(3)
    recordHint(3)
    expect(useProgressStore.getState().metrics['3']).toEqual({ attempts: 2, hintsUsed: 1 })
  })

  it('marca "para repasar" y lo quita al superarla limpia', () => {
    const { completeLesson } = useProgressStore.getState()
    completeLesson(2, { review: true })
    expect(useProgressStore.getState().review).toEqual([2])
    completeLesson(2)
    expect(useProgressStore.getState().review).toEqual([])
  })

  it('guarda en localStorage con número de versión del esquema', () => {
    useProgressStore.getState().completeLesson(5)
    const raw = JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY) ?? '{}')
    expect(raw.version).toBe(PROGRESS_SCHEMA_VERSION)
    expect(raw.state.completed).toEqual([5])
  })

  it('descarta datos de un esquema desconocido', () => {
    expect(migrateProgress({ foo: 1 }, 99)).toEqual({ completed: [], review: [], metrics: {} })
  })

  it('exporta las métricas en JSON ordenado', () => {
    const json = exportProgressJSON(
      { completed: [3, 1], review: [], metrics: { '1': { attempts: 1, hintsUsed: 0 } } },
      new Date('2026-12-05T10:00:00Z'),
    )
    const data = JSON.parse(json)
    expect(data.completed).toEqual([1, 3])
    expect(data.exportedAt).toBe('2026-12-05T10:00:00.000Z')
    expect(data.schemaVersion).toBe(PROGRESS_SCHEMA_VERSION)
  })
})
