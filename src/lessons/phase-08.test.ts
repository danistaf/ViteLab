/**
 * Tests de la fase 8 (lecciones 24 a 27): imágenes.
 * Los tamaños y registros esperados salen de builds reales de Vite 8.4.1 con
 * vite-imagetools 12.0.2 y vite-plugin-image-optimizer 2.0.3 (sharp 0.35.6).
 */
import { describe, expect, it } from 'vitest'
import { MAIN_JS_L24_URL } from '../content/courseJs'
import { applyActions, initialActionState } from '../engine/actions'
import { evaluateChallenge } from '../engine/evaluator/evaluator'
import { previewDocument } from '../engine/preview/previewDocument'
import { formatBuildOutput, simulateBuild } from '../engine/simulator/build'
import { resolveSnapshot } from '../engine/snapshots/resolve'
import { remove } from '../engine/vfs/vfs'
import {
  formatSample,
  imageDestinations,
  optimizerScenarios,
  pickCandidate,
} from '../components/visuals/imageModels'
import { lessonById } from '.'
import { lesson24 } from './phase-08/lesson-24'
import { lesson26 } from './phase-08/lesson-26'
import { VITE_CONFIG_IMAGETOOLS, VITE_CONFIG_OPTIMIZER } from './shared/projects'

const start = (id: number) => resolveSnapshot(lessonById(id)!.startState, lessonById)
const end = (id: number) => resolveSnapshot(lessonById(id)!.endState, lessonById)
type Vfs = ReturnType<typeof start>
const write = (vfs: Vfs, path: string, content: string) =>
  applyActions({ ...initialActionState(vfs) }, [{ type: 'write', path, content }]).vfs
const build = (vfs: Vfs) => simulateBuild(vfs, { base: '/mi-web/' })
const output = (vfs: Vfs) => formatBuildOutput(build(vfs), 100)
/** Líneas de tamaños de vite build (sin el registro de los plugins) */
const sizes = (vfs: Vfs) => {
  const out = output(vfs)
  const built = out.findIndex((l) => l.startsWith('✓ built'))
  return out.slice(0, built).filter((l) => /modules|^dist\//.test(l))
}
const text = (vfs: Vfs, p: string) => {
  const e = vfs[p]
  return e?.kind === 'text' ? e.content : ''
}
const H = '[\\w-]{8}'
const line = (s: string) => new RegExp(`^${s.replaceAll('#', H)}$`)
const LOGO = 'dist/assets/logo-#.png      -66%     6.07 kB ⭢  2.09 kB'

describe('fase 8', () => {
  it('lección 24: sin el import no se ve la foto; con él, el build es el real', () => {
    const r = evaluateChallenge(lesson24.challenge, {
      type: 'edit-file',
      vfs: start(24),
      startVfs: start(24),
    })
    expect(r.correct).toBe(false)
    const b = build(end(24))
    expect(b.jsApproximate).toBe(false)
    expect(b.imagesApproximate).toBe(false)
    const lines = sizes(end(24))
    expect(lines[0]).toBe('✓ 9 modules transformed.')
    expect(lines).toContainEqual(
      expect.stringMatching(/^dist\/assets\/portada-[\w-]{8}\.jpg\s+260\.04 kB$/),
    )
    expect(lines).toContainEqual(
      expect.stringMatching(/^dist\/assets\/index-[\w-]{8}\.css\s+0\.89 kB/),
    )
    expect(lines.at(-1)).toMatch(/^dist\/assets\/index-[\w-]{8}\.js\s+3\.05 kB │ gzip: 1\.\d\d kB$/)
    // El JS lleva la URL final de la foto, con la base
    const jpg = Object.keys(b.dist)
      .find((p) => p.endsWith('.jpg'))!
      .slice('dist/'.length)
    expect(text(b.dist as Vfs, b.jsChunks[0]!.path)).toContain(`\`/mi-web/${jpg}\``)
  })

  it('lección 24: con new URL() la foto se procesa igual, con un módulo menos', () => {
    const vfs = write(start(24), 'src/js/main.js', MAIN_JS_L24_URL)
    const b = build(vfs)
    expect(b.jsApproximate).toBe(false)
    expect(b.modules).toBe(8)
    expect(sizes(vfs).at(-1)).toMatch(/3\.08 kB/)
    const r = evaluateChallenge(lesson24.challenge, { type: 'edit-file', vfs, startVfs: start(24) })
    expect(r.correct).toBe(false)
  })

  it('lección 24: la visual distingue public/ (sin hash) de las importadas (con hash)', () => {
    const { rows } = imageDestinations(end(24))
    const portada = rows.find((r) => r.path.endsWith('portada.jpg'))!
    expect(portada.ways).toEqual(['import'])
    expect(portada.dist[0]!.path).toMatch(/^dist\/assets\/portada-[\w-]{8}\.jpg$/)
    const favicon = rows.find((r) => r.path === 'public/favicon.svg')!
    expect(favicon.dist[0]!.path).toBe('dist/favicon.svg')
    expect(favicon.hashed).toBe(false)
  })

  it('lección 25: sin opciones el plugin es sin pérdida y deja la foto como estaba', () => {
    const lossless = VITE_CONFIG_OPTIMIZER.replace(
      'ViteImageOptimizer({ jpg: { quality: 75 } })',
      'ViteImageOptimizer()',
    )
    const vfs = write(end(25), 'vite.config.js', lossless)
    const out = output(vfs)
    const log = out.slice(out.findIndex((l) => l.startsWith('✨')))
    expect(log[0]).toBe('✨ [vite-plugin-image-optimizer] - optimized images successfully: ')
    expect(log[1]).toMatch(line('dist/assets/logo-#.png     -66%    6.07 kB ⭢  2.09 kB'))
    expect(log[2]).toMatch(
      line(
        'dist/assets/portada-#.jpg  \\+98%     skipped original: 253.95 kB <= optimized: 504.62 kB',
      ),
    )
    expect(log[3]).toBe('dist/favicon.svg                  -1%     9.30 kB ⭢  9.30 kB')
    expect(log[5]).toBe('💰 total savings = 3.98kB/15.37kB ≈ 26%')
  })

  it('lección 25: con jpg calidad 75 la foto baja a 75,95 kB', () => {
    const lines = sizes(end(25))
    expect(lines).toContainEqual(expect.stringMatching(/portada-[\w-]{8}\.jpg\s+75\.95 kB$/))
    expect(lines).toContainEqual(expect.stringMatching(/logo-[\w-]{8}\.png\s+2\.13 kB$/))
    const out = output(end(25))
    expect(out).toContainEqual(
      expect.stringMatching(line('dist/assets/portada-#.jpg  -71%    253.95 kB ⭢  74.18 kB')),
    )
    expect(out.at(-1)).toBe('💰 total savings = 183.75kB/269.32kB ≈ 68%')
    // En dist/ la foto pesa lo optimizado, pero conserva su nombre con hash
    expect(build(end(25)).renamed['src/assets/images/portada.jpg']).toBe(
      build(end(24)).renamed['src/assets/images/portada.jpg'],
    )
  })

  it('lección 25: sin sharp el build termina pero el plugin avisa del error', () => {
    const vfs = remove(end(25), 'node_modules/sharp')
    const out = output(vfs)
    expect(out).toContain('🚨 [vite-plugin-image-optimizer] - errors during optimization: ')
    expect(out).toContainEqual(
      expect.stringMatching(/^dist\/assets\/portada-[\w-]{8}\.jpg {3}Cannot find package 'sharp'/),
    )
    expect(sizes(vfs)).toContainEqual(expect.stringMatching(/portada-[\w-]{8}\.jpg\s+260\.04 kB$/))
  })

  it('lección 25: la visual compara sin plugin, sin pérdida y calidad 75', () => {
    const s = optimizerScenarios(end(25))
    expect(s.map((x) => x.id)).toEqual(['none', 'lossless', 'q75'])
    expect(s[0]!.total).toBeGreaterThan(s[1]!.total)
    expect(s[1]!.total).toBeGreaterThan(s[2]!.total)
    expect(s.find((x) => x.current)?.id).toBe('q75')
    expect(optimizerScenarios(start(25)).find((x) => x.current)?.id).toBe('none')
  })

  it('lección 26: si vite.config importa un plugin sin instalar, falla al cargar la configuración', () => {
    const vfs = write(start(26), 'vite.config.js', VITE_CONFIG_IMAGETOOLS)
    const out = output(vfs)
    expect(out[0]).toBe(
      "vite.config.js (2:27) [UNRESOLVED_IMPORT] Could not resolve 'vite-imagetools' in vite.config.js",
    )
    expect(out).toContain('error during build:')
    expect(out.at(-1)).toMatch(
      /^Error \[ERR_MODULE_NOT_FOUND\]: Cannot find package 'vite-imagetools' imported from /,
    )
  })

  it('lección 26: con imagetools hay una WebP de 54,69 kB y el optimizador la deja igual', () => {
    const b = build(end(26))
    expect(b.jsApproximate).toBe(false)
    expect(b.imagesApproximate).toBe(false)
    expect(b.modules).toBe(10)
    const lines = sizes(end(26))
    expect(lines).toContainEqual(expect.stringMatching(/portada-[\w-]{8}\.webp\s+54\.69 kB$/))
    expect(lines.at(-1)).toMatch(/index-[\w-]{8}\.js\s+3\.17 kB/)
    const out = output(end(26))
    expect(out).toContainEqual(expect.stringMatching(line(LOGO)))
    expect(out).toContainEqual(
      expect.stringMatching(
        line(
          'dist/assets/portada-#.webp  \\+1113%    skipped original: 53.41 kB <= optimized: 648.34 kB',
        ),
      ),
    )
  })

  it('lección 26: sin imagetools, ?format=webp devuelve el JPEG', () => {
    const vfs = write(end(26), 'vite.config.js', VITE_CONFIG_OPTIMIZER)
    const b = build(vfs)
    expect(Object.keys(b.dist).some((p) => p.endsWith('.webp'))).toBe(false)
    expect(b.jsApproximate).toBe(true)
    const r = evaluateChallenge(lesson26.challenge, { type: 'edit-file', vfs, startVfs: start(26) })
    expect(r.correct).toBe(false)
  })

  it('lección 27: tres WebP y el srcset con sus anchos', () => {
    const b = build(end(27))
    expect(b.jsApproximate).toBe(false)
    expect(b.modules).toBe(10)
    const webps = sizes(end(27)).filter((l) => l.includes('.webp'))
    expect(webps.map((l) => l.split(/\s+/)[1])).toEqual(['2.88', '7.09', '54.69'])
    const files = b.imageVariants[0]!.files.map((f) => f.slice('dist/'.length))
    const js = text(b.dist as Vfs, b.jsChunks[0]!.path)
    expect(js).toContain(
      `\`/mi-web/${files[0]} 480w, /mi-web/${files[1]} 960w, /mi-web/${files[2]} 1600w\``,
    )
    // La de 1600 px es el mismo archivo que en la lección 26
    expect(files[2]).toBe(build(end(26)).imageVariants[0]!.files[0]!.slice('dist/'.length))
  })

  it('lección 27: el navegador elige el candidato según el ancho y la densidad', () => {
    const c = [
      { width: 480, bytes: 2886 },
      { width: 960, bytes: 7096 },
      { width: 1600, bytes: 54696 },
    ]
    expect(pickCandidate(c, 390, 2).chosen.width).toBe(960)
    expect(pickCandidate(c, 390, 1).chosen.width).toBe(480)
    expect(pickCandidate(c, 1600, 3)).toEqual({ needed: 2304, chosen: c[2] })
  })

  it('las visuales usan imágenes reales de la app y la vista previa también', () => {
    expect(formatSample('webp', 75)).toEqual({
      src: 'curso/recorte-webp-75.webp',
      cropBytes: 2900,
      fullBytes: 28674,
    })
    const html = previewDocument(end(24), 'dev').html
    const scripts = [...html.matchAll(/src="data:text\/javascript;charset=utf-8,([^"]+)"/g)]
    const main = decodeURIComponent(scripts[0]![1]!)
    expect(main).toContain('const portada = "data:image/webp;base64,')
  })
})
