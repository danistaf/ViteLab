/**
 * Motor de la fase 9 contra las salidas reales de Vite 8.4.1 y Vitest 5.1.2
 * (phase-09.real.json, capturadas el 6 dic 2026 a partir del final de la lección 27).
 */
import { describe, expect, it } from 'vitest'
import * as F from '../content/configFiles'
import { applyActions, initialActionState } from '../engine/actions'
import { previewDocument } from '../engine/preview/previewDocument'
import { formatBuildOutput, simulateBuild } from '../engine/simulator/build'
import { resolveSnapshot } from '../engine/snapshots/resolve'
import { formatVitest, runVitest } from '../engine/test/vitest'
import { runCommand, sessionFor } from '../engine/terminal/terminal'
import { evaluateChallenge } from '../engine/evaluator/evaluator'
import { lessonById } from '.'
import { UTILIDADES_TEST_L32 } from './phase-09/lesson-32'
import real from './phase-09.real.json'

const end27 = () => resolveSnapshot(lessonById(27)!.endState, lessonById)
type Vfs = ReturnType<typeof end27>
const with_ = (vfs: Vfs, files: Record<string, string>) =>
  applyActions(
    { ...initialActionState(vfs) },
    Object.entries(files).map(([path, content]) => ({ type: 'write' as const, path, content })),
  ).vfs
const R = real as unknown as Record<string, string[]> & {
  envDevPrelude: string
  vitestFail: string
  vitestPass: string
  vitestMatchers: string
  vitestNone: string
}
const norm = (s: string) =>
  s
    .replace(/-[\w-]{8}\./g, '-#.')
    .replace(/ │ gzip:.*$/, '')
    .replace(/\s{2,}/g, ' ')
const sizes = (lines: string[]) =>
  lines.filter((l) => /^(vite v|✓ \d+ modules|(dist|docs)\/[^ ]+\s+\d)/.test(l)).map(norm)

function terminal(vfs: Vfs, ...commands: string[]) {
  let ctx = { vfs, session: sessionFor(vfs) }
  let last = runCommand('clear', ctx)
  for (const c of commands) {
    last = runCommand(c, ctx)
    ctx = { vfs: last.vfs, session: last.session }
  }
  return last
}

describe('motor de la fase 9', () => {
  it('el alias @ da el mismo build que las rutas relativas', () => {
    const vfs = with_(end27(), {
      'vite.config.js': F.VITE_CONFIG_L29,
      'src/js/main.js': F.MAIN_JS_L29,
    })
    const b = simulateBuild(vfs, { base: '/mi-web/' })
    expect(b.ok).toBe(true)
    expect(b.jsApproximate).toBe(false)
    expect(sizes(formatBuildOutput(b, 1))).toEqual(sizes(R.alias!))
  })

  it('sin el alias, el build falla con el error real de Rolldown', () => {
    const vfs = with_(end27(), {
      'vite.config.js': F.VITE_CONFIG_L28,
      'src/js/main.js': F.MAIN_JS_L29,
    })
    const lines = formatBuildOutput(simulateBuild(vfs, { base: '/mi-web/' }), 1)
    const text = lines.join('\n').replace('…/src/js/main.js', 'src/js/main.js')
    for (const l of R.noalias!) expect(text).toContain(l)
  })

  it('sin el alias, dev responde 500 con el error real de vite:import-analysis', () => {
    const vfs = with_(end27(), {
      'vite.config.js': F.VITE_CONFIG_L28,
      'src/js/main.js': F.MAIN_JS_L29,
    })
    const doc = previewDocument(vfs, 'dev')
    expect(doc.notes[0]).toContain(R.noaliasDev![0]!.replace(/^\S+ /, ''))
  })

  it('variables de entorno: el build en production y en staging coincide con el real', () => {
    const vfs = with_(end27(), {
      'vite.config.js': F.VITE_CONFIG_L31,
      'src/js/main.js': F.MAIN_JS_L30,
      '.env': F.ENV_L30,
      '.env.production': F.ENV_PRODUCTION_L30,
      '.env.staging': F.ENV_STAGING_L31,
    })
    const prod = terminal(vfs, 'npm run build')
    expect(prod.build!.jsApproximate).toBe(false)
    expect(sizes(prod.lines.map((l) => l.text))).toEqual(sizes(R.cfgBuild!))
    const staging = terminal(vfs, 'npx vite build --mode staging')
    expect(staging.build!.jsApproximate).toBe(false)
    expect(sizes(staging.lines.map((l) => l.text))).toEqual(sizes(R.staging!))
    const js = Object.entries(staging.build!.dist).find(([p]) => /index-.*\.js$/.test(p))![1]
    expect(js.kind === 'text' && js.content).toContain('Mi web (pruebas) · staging')
  })

  it('dev: puerto 3000, base según command e import.meta.env con VITE_NOMBRE_WEB', () => {
    const l28 = with_(end27(), { 'vite.config.js': F.VITE_CONFIG_L28 })
    expect(terminal(l28, 'npm run dev').lines.map((l) => l.text)).toContain(R.dev28![1])
    const l31 = with_(l28, {
      'vite.config.js': F.VITE_CONFIG_L31,
      'src/js/main.js': F.MAIN_JS_L30,
      '.env': F.ENV_L30,
    })
    expect(terminal(l31, 'npm run dev').lines.map((l) => l.text)).toContain(R.cfgDev![1])
    const l30 = with_(l28, {
      'vite.config.js': F.VITE_CONFIG_L29,
      'src/js/main.js': F.MAIN_JS_L30,
      '.env': F.ENV_L30,
    })
    const html = previewDocument(l30, 'dev').html
    const main = /src="data:text\/javascript;charset=utf-8,([^"]+)"/.exec(html)![1]!
    expect(decodeURIComponent(main)).toContain(R.envDevPrelude)
  })

  const now = new Date('2026-12-06T18:12:30')
  const vitestLines = (vfs: Vfs) =>
    formatVitest(vfs, runVitest(vfs, now), 'RAIZ', now).map((l) => l.text)
  const realLines = (log: string) =>
    log
      .replace(/^FAIL 1\n/, '')
      .replace('--stderr--\n', '')
      .replace(/RUN {2}v5\.1\.2 \S+/, 'RUN  v5.1.2 RAIZ')
      .split('\n')

  it('Vitest: la prueba del precio falla por el espacio duro, como en la ejecución real', () => {
    const vfs = with_(end27(), { 'src/js/utilidades.test.js': F.UTILIDADES_TEST })
    const sim = vitestLines(vfs)
    const r = realLines(R.vitestFail)
    // Mismo contenido; el bloque de fallos va antes del resumen (stderr en la terminal)
    for (const l of r.filter((x) => x.trim() && !/Start at|Duration/.test(x)))
      expect(sim).toContain(l)
  })

  it('Vitest: los mensajes de toMatch, toEqual y toContain son los reales', () => {
    const test = `import { describe, expect, it } from 'vitest'
import { anioActual, formatearPrecio, saludar } from './utilidades.js'

describe('formatos', () => {
  it('toMatch falla', () => {
    expect(saludar('Ana')).toMatch(/^Adiós/)
  })

  it('toEqual falla', () => {
    expect(anioActual()).toEqual(1999)
  })

  it('toContain falla', () => {
    expect(formatearPrecio(5)).toContain('$')
  })

  it('pasa', () => {
    expect(saludar('Luis')).toBe('Hola, Luis')
  })
})
`
    const sim = vitestLines(with_(end27(), { 'src/js/utilidades.test.js': test }))
    const r = realLines(R.vitestMatchers).map((l) => l.replace(/\d+ms$/, '#ms'))
    const s = sim.map((l) => l.replace(/\d+ms$/, '#ms'))
    for (const l of r.filter((x) => x.trim() && !/Start at|Duration/.test(x)))
      expect(s).toContain(l)
  })

  it('Vitest: con \\s la prueba pasa; sin archivos, el aviso real', () => {
    const pass = with_(end27(), {
      'src/js/utilidades.test.js': F.UTILIDADES_TEST.replace(
        "toBe('49,00 €')",
        'toMatch(/^49,00\\s€$/)',
      ),
    })
    const sim = vitestLines(pass)
    for (const l of realLines(R.vitestPass).filter((x) => x.trim() && !/Start at|Duration/.test(x)))
      expect(sim).toContain(l)
    const none = vitestLines(end27())
    for (const l of realLines(R.vitestNone).filter((x) => x.trim())) expect(none).toContain(l)
  })
})

const start = (id: number) => resolveSnapshot(lessonById(id)!.startState, lessonById)
const end = (id: number) => resolveSnapshot(lessonById(id)!.endState, lessonById)
const passes = (id: number, vfs: Vfs) =>
  evaluateChallenge(lessonById(id)!.challenge, { type: 'edit-file', vfs, startVfs: start(id) })
    .correct

describe('lecciones 28 a 32', () => {
  it('ningún reto se supera sin hacer nada y todos con el estado final', () => {
    for (const id of [28, 29, 30, 31, 32]) {
      expect(passes(id, start(id))).toBe(false)
      expect(passes(id, end(id))).toBe(true)
    }
  })

  it('los builds del final de cada lección son los reales', () => {
    const real = { 28: 'base27', 29: 'alias', 30: 'env', 31: 'cfgBuild', 32: 'cfgBuild' } as const
    for (const [id, key] of Object.entries(real)) {
      const r = terminal(end(Number(id)), 'npm run build')
      expect(r.build!.jsApproximate).toBe(false)
      expect(sizes(r.lines.map((l) => l.text))).toEqual(sizes(R[key]!))
    }
  })

  it('lección 29: solo con los imports cambiados (sin alias) no se supera', () => {
    const vfs = with_(start(29), { 'src/js/main.js': F.MAIN_JS_L29 })
    expect(passes(29, vfs)).toBe(false)
  })

  it('lección 32: con la prueba de toBe el reto no se supera; el script test la ejecuta', () => {
    const vfs = with_(end(32), { 'src/js/utilidades.test.js': F.UTILIDADES_TEST })
    expect(passes(32, vfs)).toBe(false)
    const out = terminal(vfs, 'npm test').lines.map((l) => l.text)
    expect(out).toContain('      Tests  1 failed | 1 passed (2)')
    expect(terminal(end(32), 'npm test').lines.map((l) => l.text)).toContain(
      '      Tests  2 passed (2)',
    )
    expect(F.UTILIDADES_TEST).not.toBe(UTILIDADES_TEST_L32)
  })

  it('lección 32: npm install -D vitest añade 19 paquetes, como el real', () => {
    const r = terminal(start(32), 'npm install -D vitest')
    expect(r.lines.map((l) => l.text).join(' ')).toContain('added 19 packages')
  })

  it('guardar vite.config.js con dev en marcha reinicia el servidor con el puerto nuevo', async () => {
    const { useProjectStore } = await import('../store/project')
    const store = useProjectStore.getState()
    store.load(end(28))
    useProjectStore.getState().run('npm run dev')
    useProjectStore
      .getState()
      .editFile('vite.config.js', F.VITE_CONFIG_L28.replace('port: 3000', 'port: 3001'))
    const s = useProjectStore.getState()
    expect(s.session.server?.port).toBe(3001)
    expect(s.lines.map((l) => l.text)).toContain('  ➜  Local:   http://localhost:3001/mi-web/')
    expect(
      s.lines.some((l) => l.text.endsWith('[vite] vite.config.js changed, restarting server...')),
    ).toBe(true)
  })
})
