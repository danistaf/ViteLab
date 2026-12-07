/**
 * Fase 11 contra las salidas reales de Vite 8.4.1 (phase-11.real.json, capturadas el
 * 7 dic 2026 a partir del final de la lección 36).
 */
import { describe, expect, it } from 'vitest'
import { MAIN_JS_L37 } from '../content/architectureFiles'
import {
  architecture,
  kebab,
  namingReport,
  responsibilities,
} from '../components/visuals/architectureModels'
import { applyActions, initialActionState } from '../engine/actions'
import { formatBuildOutput, simulateBuild } from '../engine/simulator/build'
import { resolveSnapshot } from '../engine/snapshots/resolve'
import { lessonById } from '.'
import real from './phase-11.real.json'

const start = (id: number) => resolveSnapshot(lessonById(id)!.startState, lessonById)
const end = (id: number) => resolveSnapshot(lessonById(id)!.endState, lessonById)
const R = real as unknown as Record<string, string[]>
const norm = (lines: string[]) =>
  lines
    .filter((l) => /^(vite v|✓ \d+ modules|dist\/[^ ]+\.(html|css|js)\s)/.test(l))
    .map((l) =>
      l
        .replace(/-[\w-]{8}\./g, '-#.')
        .replace(/ │ gzip:.*$/, '')
        .replace(/\s{2,}/g, ' '),
    )

describe('fase 11', () => {
  it('el proyecto repartido en secciones da el build real', () => {
    const b = simulateBuild(end(37), { base: '/mi-web/' })
    expect(b.ok).toBe(true)
    expect(b.jsApproximate).toBe(false)
    expect(norm(formatBuildOutput(b, 1))).toEqual(norm(R.l37!))
  })

  it('el mapa coloca cada archivo en su capa', () => {
    const layers = Object.fromEntries(architecture(end(37)).map((m) => [m.path, m.layer]))
    expect(layers['src/js/main.js']).toBe('entrada')
    expect(layers['src/js/secciones/portada.js']).toBe('secciones')
    expect(layers['src/js/utilidades.js']).toBe('utilidades')
    const main = architecture(end(37)).find((m) => m.path === 'src/js/main.js')!
    expect(main.imports).toContainEqual({ path: 'src/js/secciones/contacto.js', lazy: true })
  })

  it('la lección 38 empieza con un nombre fuera de la convención y termina sin ninguno', () => {
    const bad = namingReport(start(38)).filter((c) => !c.ok)
    expect(bad.map((c) => c.name)).toEqual(['src/js/secciones/PieDePagina.js'])
    expect(bad[0]!.suggestion).toBe('pie-de-pagina.js')
    expect(namingReport(end(38)).filter((c) => !c.ok)).toEqual([])
    expect(end(38)['src/js/main.js']).toEqual({ kind: 'text', content: MAIN_JS_L37 })
  })

  it('kebab quita mayúsculas, espacios y acentos', () => {
    expect(kebab('Pie De Página')).toBe('pie-de-pagina')
    expect(kebab('mostrarPortada')).toBe('mostrar-portada')
  })

  it('como en Linux, una mayúscula que no coincide rompe el build simulado', () => {
    const vfs = applyActions({ ...initialActionState(end(37)) }, [
      {
        type: 'write',
        path: 'src/js/main.js',
        content: MAIN_JS_L37.replace('secciones/pie.js', 'secciones/Pie.js'),
      },
    ]).vfs
    expect(simulateBuild(vfs, { base: '/mi-web/' }).ok).toBe(false)
    // En Windows, en cambio, el build real fue idéntico
    expect(norm(R.caseBuild!)).toEqual(norm(R.l37!))
  })

  it('responsabilidades: utilidades.js tiene pruebas y no toca el DOM', () => {
    const rows = responsibilities(end(39))
    const util = rows.find((r) => r.path === 'src/js/utilidades.js')!
    expect(util.tested).toBe(true)
    expect(util.dom).toBe(false)
    const portada = rows.find((r) => r.path === 'src/js/secciones/portada.js')!
    expect(portada.jobs).toContain('pinta HTML')
    expect(end(39)['README.md']?.kind).toBe('text')
  })
})
