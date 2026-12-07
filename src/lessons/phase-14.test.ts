/**
 * Fase 14 contra las capturas reales del 7 dic 2026 (phase-14.real.json y perfFiles.ts):
 * vite-plugin-compression2 2.5.4 con Vite 8.4.1, cabeceras de GitHub Pages y Lighthouse 13.7.0.
 */
import { describe, expect, it } from 'vitest'
import { PACKAGE_JSON_L51, VITE_CONFIG_L51 } from '../content/perfFiles'
import { applyActions, initialActionState } from '../engine/actions'
import { compressionOptions } from '../engine/perf/compression'
import { contrastRatio, lighthouseView, menuContrast, parseColor } from '../engine/perf/lighthouse'
import { optionsKey, prettierOptions, runPrettier } from '../engine/quality/prettier'
import { formatBuildOutput, simulateBuild } from '../engine/simulator/build'
import { resolveSnapshot } from '../engine/snapshots/resolve'
import { runCommand, sessionFor, type CommandResult } from '../engine/terminal/terminal'
import type { ProjectSnapshot } from '../engine/types'
import { runValidator } from '../engine/validators/validators'
import { readText, writeText } from '../engine/vfs/vfs'
import { cacheModel, compressionModel } from '../components/visuals/perfModels'
import { lessonById } from '.'
import real from './phase-14.real.json'

const R = real as Record<keyof typeof real, string[]>
const start = (id: number) => resolveSnapshot(lessonById(id)!.startState, lessonById)
const end = (id: number) => resolveSnapshot(lessonById(id)!.endState, lessonById)

function sh(vfs: ProjectSnapshot, ...commands: string[]): CommandResult {
  let ctx = { vfs, session: sessionFor(vfs) }
  let last: CommandResult | null = null
  for (const c of commands) {
    last = runCommand(c, ctx)
    ctx = { vfs: last.vfs, session: last.session }
  }
  return last!
}
const text = (r: CommandResult) => r.lines.map((l) => l.text)
/** Sin hash, sin la columna gzip (fflate puede variar ±0,01 kB) y con espacios simples */
const norm = (s: string) =>
  s
    .replace(/-[\w-]{8}\./g, '-#.')
    .replace(/ │ gzip:.*$/, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
const validator = (id: number, vfs: ProjectSnapshot) => {
  const c = lessonById(id)!.challenge
  if (c.type !== 'edit-file') throw new Error('no es edit-file')
  return runValidator(c.validator, { vfs, content: readText(vfs, c.file), original: undefined })
}

describe('fase 14 · compresión', () => {
  it('instalar vite-plugin-compression2: 2 paquetes y package.json real', () => {
    const r = sh(start(51), 'npm install -D vite-plugin-compression2')
    expect(text(r)[1]).toMatch(/^added 2 packages, and audited \d+ packages in 2s$/)
    expect(R.installCompression[1]).toMatch(/^added 2 packages/)
    expect(JSON.parse(readText(r.vfs, 'package.json')!)).toEqual(JSON.parse(PACKAGE_JSON_L51))
  })

  it('el build con compression() da el informe real (salvo hashes y ±0,01 kB de .br)', () => {
    const vfs = end(51)
    expect(compressionOptions(vfs)).toEqual({
      algorithms: ['gzip', 'brotliCompress'],
      threshold: 0,
      unsupported: [],
    })
    const b = simulateBuild(vfs, { base: '/mi-web/' })
    expect(b.jsApproximate).toBe(false)
    expect(b.compressionApproximate).toBe(false)
    const sim = formatBuildOutput(b, 1).map(norm)
    const realLines = R.buildCompression.map(norm)
    // Mismo orden, mismos archivos y mismo formato
    const names = (lines: string[]) => lines.map((l) => l.split(' ')[0])
    const from = (lines: string[]) => {
      const out = lines.slice(lines.indexOf('computing gzip size...'))
      while (out.at(-1) === '') out.pop()
      return out
    }
    expect(names(from(sim))).toEqual(names(from(realLines)))
    // Tamaños: iguales salvo servicios.html.br (los hashes del HTML comprimen distinto)
    const sizes = (lines: string[]) =>
      Object.fromEntries(
        from(lines)
          .filter((l) => /^dist\//.test(l))
          .map((l) => [l.split(' ')[0], l.split(' ').slice(1).join(' ')]),
      )
    const s = sizes(sim)
    const r = sizes(realLines)
    for (const [file, size] of Object.entries(r)) {
      if (file === 'dist/servicios.html.br') expect(s[file]).toBe('0.48 kB')
      else expect([file, s[file]]).toEqual([file, size])
    }
    // El plugin escribe «✓ built in» después de sus líneas de public/
    const tail = formatBuildOutput(b, 1).slice(-4)
    expect(tail).toEqual([
      '',
      'dist/favicon.svg.gz     1.48 kB',
      'dist/favicon.svg.br     1.23 kB',
      '✓ built in 1ms',
    ])
  })

  it('sin el optimizador de imágenes: una sola línea en blanco antes de favicon (real)', () => {
    let vfs = end(51)
    vfs = writeText(
      vfs,
      'vite.config.js',
      readText(vfs, 'vite.config.js')!
        .split('\n')
        .filter((l) => !/ViteImageOptimizer/.test(l))
        .join('\n'),
    )
    const out = formatBuildOutput(simulateBuild(vfs, { base: '/mi-web/' }), 1)
    const realTail = R.buildCompressionNoOptimizer.filter((l) => l !== '' || true)
    const i = realTail.findIndex((l) => l.startsWith('dist/favicon.svg.gz'))
    expect(out.slice(-5, -3).map(norm)).toEqual(realTail.slice(i - 2, i).map(norm))
  })

  it('algorithms y threshold: solo .br y solo archivos de 1024 bytes o más (real)', () => {
    let vfs = end(51)
    vfs = writeText(
      vfs,
      'vite.config.js',
      readText(vfs, 'vite.config.js')!.replace(
        'compression(),',
        "compression({ algorithms: ['brotliCompress'], threshold: 1024 }),",
      ),
    )
    const b = simulateBuild(vfs, { base: '/mi-web/' })
    const files = b.compressed.map((f) => f.path.replace(/-[\w-]{8}\./, '-#.'))
    const realFiles = R.buildBrotliThreshold
      .filter((l) => /\.(br|gz)\s/.test(l))
      .map((l) => l.split(/\s+/)[0]!.replace(/-[\w-]{8}\./, '-#.'))
    expect(files.sort()).toEqual(realFiles.sort())
  })

  it('servicios.js no tiene .gz: 127 bytes no es menos que 107 (real)', () => {
    const b = simulateBuild(end(51), { base: '/mi-web/' })
    const servicios = b.compressed.filter((f) => /servicios-.*\.js/.test(f.path))
    expect(servicios.map((f) => [f.algorithm, f.bytes])).toEqual([['brotliCompress', 97]])
  })

  it('la visual de compresión lee los .gz y .br de dist/', () => {
    const before = compressionModel(start(51))
    expect(before.files).toBe(0)
    expect(before.rows.every((r) => r.gzip?.source === 'estimate')).toBe(true)
    const after = compressionModel(end(51))
    expect(after.files).toBe(15)
    const index = after.rows.find((r) => r.path === 'dist/index.html')!
    // Real: 535 y 382 bytes. El HTML simulado enlaza otros hashes y comprime unos bytes distinto
    expect(index.bytes).toBe(1025)
    expect(index.gzip).toMatchObject({ source: 'file', approximate: false })
    expect(Math.abs(index.gzip!.bytes - 535)).toBeLessThanOrEqual(6)
    expect(Math.abs(index.brotli!.bytes - 382)).toBeLessThanOrEqual(6)
  })

  it('lección 51: el reto falla al empezar y pasa al final', () => {
    expect(validator(51, start(51)).ok).toBe(false)
    expect(validator(51, end(51)).ok).toBe(true)
    // Sin build no hay .gz en dist/
    const noBuild = applyActions(initialActionState(start(51)), [
      { type: 'command', input: 'npm install -D vite-plugin-compression2' },
      { type: 'write', path: 'vite.config.js', content: VITE_CONFIG_L51 },
    ]).vfs
    expect(validator(51, noBuild).message).toMatch(/index\.html\.gz/)
  })
})

describe('fase 14 · caché', () => {
  it('las cuatro visitas con las reglas de GitHub Pages', () => {
    const scenarios = cacheModel(end(52))!
    const files = (i: number) =>
      scenarios[i]!.requests.map((r) => [r.path.replace(/-[\w-]{8}\./, '-#.'), r.result])
    expect(files(0)).toEqual([
      ['dist/index.html', 'download'],
      ['dist/favicon.svg', 'download'],
      ['dist/assets/index-#.js', 'download'],
      ['dist/assets/utilidades-#.js', 'download'],
      ['dist/assets/utilidades-#.css', 'download'],
      ['dist/assets/logo-#.png', 'download'],
    ])
    expect(scenarios[1]!.requests.every((r) => r.result === 'cache')).toBe(true)
    expect(scenarios[2]!.requests.every((r) => r.result === 'revalidate')).toBe(true)
    // Al cambiar style.css cambian el CSS y los JS que lo importan (real con Vite 8.4.1)
    expect(files(3)).toEqual([
      ['dist/index.html', 'download'],
      ['dist/favicon.svg', 'revalidate'],
      ['dist/assets/index-#.js', 'download'],
      ['dist/assets/utilidades-#.js', 'download'],
      ['dist/assets/utilidades-#.css', 'download'],
      ['dist/assets/logo-#.png', 'revalidate'],
    ])
    expect(scenarios[3]!.renamed.length).toBe(3)
  })

  it('el hash del JS cambia con su CSS; contacto.js, que no lo importa, no', () => {
    const vfs = end(52)
    const a = simulateBuild(vfs, { base: '/mi-web/' })
    const b = simulateBuild(
      writeText(
        vfs,
        'src/css/style.css',
        readText(vfs, 'src/css/style.css')! + '\n.x {\n  color: red;\n}\n',
      ),
      { base: '/mi-web/' },
    )
    const js = (r: typeof a) => r.jsChunks.map((c) => c.path).sort()
    const changed = js(a).filter((p) => !js(b).includes(p))
    expect(changed.map((p) => p.split('/').pop()!.split('-')[0]).sort()).toEqual([
      'index',
      'servicios',
      'utilidades',
    ])
  })
})

describe('fase 14 · Lighthouse y Core Web Vitals', () => {
  it('contraste del menú: 4,05 con #cb5e30, como Lighthouse; 4,5 o más al final de la 53', () => {
    const before = menuContrast(end(52))!
    expect(before.background).toBe('#cb5e30')
    expect(before.foreground).toBe('#ffffff')
    expect(before.ratio.toFixed(2)).toBe('4.05')
    expect(menuContrast(end(53))!.ratio).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(parseColor('#fff')!, parseColor('#000')!)).toBe(21)
  })

  it('cada estado del curso muestra su medición real', () => {
    expect(lighthouseView(end(52)).run).toBe('base')
    expect(lighthouseView(end(52)).mobile.scores).toEqual({
      performance: 100,
      accessibility: 94,
      'best-practices': 100,
      seo: 91,
      'agentic-browsing': 100,
    })
    expect(lighthouseView(end(53)).run).toBe('contrast')
    expect(lighthouseView(start(54)).run).toBe('nodims')
    expect(lighthouseView(start(54)).repeats[0]!.metrics.cls.value).toBe('0.066')
    expect(lighthouseView(end(54)).run).toBe('fetchprio')
    // Solo la meta description: SEO 100, accesibilidad 94
    const meta = writeText(end(52), 'index.html', readText(end(53), 'index.html')!)
    expect(
      lighthouseView(writeText(meta, 'servicios.html', readText(end(53), 'servicios.html')!)).run,
    ).toBe('meta')
  })

  it('lecciones 53 y 54: los retos fallan al empezar y pasan al final', () => {
    expect(validator(53, start(53)).ok).toBe(false)
    expect(validator(53, end(53)).ok).toBe(true)
    expect(validator(54, start(54)).message).toMatch(/src\/js\/main\.js \(línea 9\)/)
    expect(validator(54, end(54)).ok).toBe(true)
  })

  it('el JS de dist/ es el real en todas las lecciones de la fase', () => {
    for (const id of [51, 52, 53, 54]) {
      expect(simulateBuild(start(id), { base: '/mi-web/' }).jsApproximate).toBe(false)
      expect(simulateBuild(end(id), { base: '/mi-web/' }).jsApproximate).toBe(false)
    }
  })

  it('los archivos de la fase pasan Prettier con la base real (lint-staged no falla)', () => {
    for (const id of [53, 54]) {
      const vfs = end(id)
      const run = runPrettier(vfs)
      expect(optionsKey(prettierOptions(vfs).options)).not.toBe('default')
      expect(run.files.filter((f) => f.changed).map((f) => f.path)).toEqual([])
      expect(run.files.every((f) => f.exact)).toBe(true)
    }
  })
})
