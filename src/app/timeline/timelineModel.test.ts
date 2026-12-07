import { describe, expect, it } from 'vitest'
import { getOutline } from '../../content/curriculum'
import { lessonById } from '../../lessons'
import { stopView, TIMELINE_STOPS, visibleProject } from './timelineModel'

const view = (lesson: number) =>
  stopView(
    TIMELINE_STOPS.find((s) => s.lesson === lesson)!,
    lessonById,
  )

describe('timeline del proyecto', () => {
  it('las paradas van en orden y cada una se compara con una anterior del mismo camino', () => {
    const ids = TIMELINE_STOPS.map((s) => s.lesson)
    expect(ids).toEqual([...ids].sort((a, b) => a - b))
    for (const stop of TIMELINE_STOPS) {
      expect(getOutline(stop.lesson), `lección ${stop.lesson}`).toBeDefined()
      if (stop.compareTo !== undefined) {
        expect(ids).toContain(stop.compareTo)
        expect(stop.compareTo).toBeLessThan(stop.lesson)
      }
    }
    // Empieza en el proyecto recién creado y termina en el proyecto final
    expect(ids[0]).toBe(3)
    expect(ids.at(-1)).toBe(58)
  })

  it('oculta node_modules, dist y los datos internos de Git', () => {
    const vfs = visibleProject({
      'index.html': { kind: 'text', content: '' },
      node_modules: { kind: 'dir' },
      'dist/index.html': { kind: 'text', content: '' },
      '.git/state.json': { kind: 'text', content: '{}' },
      '.husky/pre-commit': { kind: 'text', content: 'npx lint-staged' },
      '.husky/_/pre-commit': { kind: 'text', content: '' },
    })
    expect(Object.keys(vfs)).toEqual(['index.html', '.husky/pre-commit'])
  })

  it('la plantilla de Vite se limpia en la lección 4', () => {
    const v = view(4)
    expect(v.changes?.removed).toContain('src/counter.js')
    expect(v.changes?.added).toEqual(
      expect.arrayContaining(['src/js/main.js', 'src/css/style.css']),
    )
    expect(v.hasDist).toBe(false)
  })

  it('el primer build genera dist/ pero no cambia el código', () => {
    const v = view(8)
    expect(v.hasDist).toBe(true)
    expect(v.vfs['dist/index.html']).toBeUndefined()
  })

  it('la web multipágina añade la página de servicios y los includes', () => {
    const v = view(45)
    expect(v.changes?.added).toEqual(
      expect.arrayContaining(['servicios.html', 'src/partials/cabecera.html']),
    )
  })

  it('el proyecto final tiene la página de contacto', () => {
    const v = view(58)
    expect(v.vfs['contacto.html']).toBeDefined()
    expect(v.files).toBeGreaterThan(view(3).files)
  })
})
