/**
 * Motor de la fase 10 contra las salidas reales de Vite 8.4.1 (phase-10.real.json,
 * capturadas el 7 dic 2026 a partir del final de la lección 32).
 */
import { describe, expect, it } from 'vitest'
import * as F from '../content/pluginFiles'
import { applyActions, initialActionState } from '../engine/actions'
import { inlinePlugins, visualizerOptions } from '../engine/config/plugins'
import { formatBuildOutput, simulateBuild } from '../engine/simulator/build'
import { resolveSnapshot } from '../engine/snapshots/resolve'
import { devConfigRestart, runCommand, sessionFor } from '../engine/terminal/terminal'
import { runValidator } from '../engine/validators/validators'
import { lessonById } from '.'
import { LEGACY_VIEW, projectPlugins, squarify } from '../components/visuals/pluginModels'
import real from './phase-10.real.json'

const end32 = () => resolveSnapshot(lessonById(32)!.endState, lessonById)
type Vfs = ReturnType<typeof end32>
const with_ = (vfs: Vfs, files: Record<string, string>) =>
  applyActions(
    { ...initialActionState(vfs) },
    Object.entries(files).map(([path, content]) => ({ type: 'write' as const, path, content })),
  ).vfs
const R = real as unknown as Record<string, string[]> & { statsHtmlBytes: number }

/**
 * Las líneas que no dependen de los tiempos ni de las imágenes. Como en la fase 9, los hashes
 * y el gzip simulados no coinciden con los reales: se comparan nombres, orden y pesos.
 */
const norm = (lines: string[]) =>
  lines
    .filter((l) => !/^dist\/(assets\/(portada|logo)|favicon)|^✨|^💰|^\s*$/.test(l))
    .map((l) =>
      l
        .replace(/built in .*/, 'built in')
        .replace(/-[\w-]{8}\./g, '-#.')
        .replace(/ │ gzip:.*$/, '')
        .replace(/\s{2,}/g, ' '),
    )

function terminal(vfs: Vfs, ...commands: string[]) {
  let ctx = { vfs, session: sessionFor(vfs) }
  let last = runCommand('clear', ctx)
  for (const c of commands) {
    last = runCommand(c, ctx)
    ctx = { vfs: last.vfs, session: last.session }
  }
  return last
}

describe('motor de la fase 10', () => {
  it('lee el plugin aviso de vite.config.js', () => {
    const vfs = with_(end32(), { 'vite.config.js': F.VITE_CONFIG_L33 })
    expect(inlinePlugins(vfs)).toEqual([
      {
        name: 'aviso',
        hooks: ['buildStart', 'closeBundle'],
        logs: { buildStart: ['Empieza el build'], closeBundle: ['dist/ está listo'] },
      },
    ])
    expect(runValidator('plugin-log:buildStart', { vfs, content: '', original: '' }).ok).toBe(true)
  })

  it('un plugin definido pero fuera de la lista plugins no cuenta', () => {
    const vfs = with_(end32(), {
      'vite.config.js': F.VITE_CONFIG_L33.replace(', aviso()]', ']'),
    })
    expect(inlinePlugins(vfs)).toEqual([])
  })

  it('npm run build escribe los console.log donde Vite llama a cada hook', () => {
    const vfs = with_(end32(), { 'vite.config.js': F.VITE_CONFIG_L33 })
    const b = simulateBuild(vfs, { base: '/mi-web/' })
    expect(b.ok).toBe(true)
    expect(b.jsApproximate).toBe(false)
    expect(norm(formatBuildOutput(b, 1))).toEqual(norm(R.l33Build!))
  })

  it('npm run dev escribe buildStart antes de «ready in» y el reinicio repite los hooks', () => {
    const vfs = with_(end32(), { 'vite.config.js': F.VITE_CONFIG_L33 })
    const dev = terminal(vfs, 'npm run dev')
    const text = dev.lines.map((l) => l.text)
    expect(text.indexOf('Empieza el build')).toBeLessThan(
      text.findIndex((t) => t.includes('ready in')),
    )
    const edited = with_(vfs, {
      'vite.config.js': F.VITE_CONFIG_L33.replace("'dist/ está listo'", "'Listo'"),
    })
    const restart = devConfigRestart(edited, dev.session, new Date(), vfs)!
    const strip = (l: string) => l.replace(/^\d\d:\d\d:\d\d /, '')
    const realRestart = R.l33Dev!.slice(R.l33Dev!.findIndex((l) => l.includes('restarting')))
    expect(restart.lines.slice(0, realRestart.length).map((l) => strip(l.text))).toEqual(
      realRestart.map(strip),
    )
  })

  it('con rollup-plugin-visualizer, el build no cambia y crea stats.html en la raíz', () => {
    const installed = terminal(end32(), 'npm install -D rollup-plugin-visualizer')
    const text = installed.lines.map((l) => l.text)
    expect(text.join(' ')).toContain('added 27 packages')
    const vfs = with_(installed.vfs, { 'vite.config.js': F.VITE_CONFIG_L35 })
    expect(visualizerOptions(vfs)).toEqual({ filename: 'stats.html', template: 'treemap' })
    const built = terminal(vfs, 'npm run build')
    expect(built.vfs['stats.html']?.kind).toBe('text')
    expect(built.vfs['dist/stats.html']).toBeUndefined()
    const b = simulateBuild(vfs, { base: '/mi-web/' })
    expect(norm(formatBuildOutput(b, 1))).toEqual(norm(R.l35Build!))
  })

  it('sin instalar rollup-plugin-visualizer, vite.config.js no carga', () => {
    const vfs = with_(end32(), { 'vite.config.js': F.VITE_CONFIG_L35 })
    const b = simulateBuild(vfs, { base: '/mi-web/' })
    expect(b.configError).toBe(true)
    expect(b.errors[0]).toContain("Cannot find package 'rollup-plugin-visualizer'")
  })

  it('los datos del mapa del bundle cuadran con los informes reales', () => {
    const p = F.BUNDLE_STATS.proyecto
    expect(p.chunks.map((c) => c.kB)).toEqual([3.34, 0.23])
    expect(F.BUNDLE_STATS.lodash.chunks[0]!.kB).toBe(74.13)
    expect(F.BUNDLE_STATS.lodashEs.chunks[0]!.kB).toBe(5.65)
    expect(F.BUNDLE_STATS.lodashEs.transformed).toBe(650)
  })
})

describe('visuales de la fase 10', () => {
  it('los plugins del proyecto salen en el orden de Vite: pre, normales y post', () => {
    const end35 = resolveSnapshot(lessonById(35)!.endState, lessonById)
    expect(projectPlugins(end35).map((p) => p.name)).toEqual([
      'imagetools',
      'aviso',
      'visualizer',
      'vite-plugin-image-optimizer',
    ])
    expect(end35['stats.html']?.kind).toBe('text')
  })

  it('el treemap reparte toda el área', () => {
    const cells = squarify([
      { id: 'a', value: 6 },
      { id: 'b', value: 3 },
      { id: 'c', value: 1 },
      { id: 'd', value: 0 },
    ])
    expect(cells).toHaveLength(3)
    const area = cells.reduce((s, c) => s + c.w * c.h, 0)
    expect(area).toBeCloseTo(6000)
    expect(cells[0]!.w * cells[0]!.h).toBeCloseTo(3600)
  })

  it('plugin-legacy: dos pasadas y los archivos -legacy', () => {
    expect(LEGACY_VIEW.passes).toBe(2)
    expect(LEGACY_VIEW.legacy.some((l) => l.includes('polyfills-legacy'))).toBe(true)
    expect(LEGACY_VIEW.modern.some((l) => l.includes('legacy'))).toBe(false)
  })
})
