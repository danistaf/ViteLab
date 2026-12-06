/**
 * Tests de la fase 6 (lecciones 15 a 19): CSS con Vite en el proyecto del curso.
 */
import { describe, expect, it } from 'vitest'
import { applyActions, initialActionState } from '../engine/actions'
import { processCssModule } from '../engine/css/pipeline'
import { evaluateChallenge } from '../engine/evaluator/evaluator'
import { previewDocument } from '../engine/preview/previewDocument'
import { resolveSnapshot } from '../engine/snapshots/resolve'
import { readText } from '../engine/vfs/vfs'
import { lessonById } from '.'
import { lesson15 } from './phase-06/lesson-15'
import { lesson17 } from './phase-06/lesson-17'
import { POSTCSS_CONFIG } from './shared/projects'

const start = (id: number) => resolveSnapshot(lessonById(id)!.startState, lessonById)
const end = (id: number) => resolveSnapshot(lessonById(id)!.endState, lessonById)
type Vfs = ReturnType<typeof start>
const run = (vfs: Vfs, actions: Parameters<typeof applyActions>[1]) =>
  applyActions({ ...initialActionState(vfs) }, actions).vfs
const distCss = (vfs: Vfs) =>
  Object.entries(vfs).find(([k]) => k.startsWith('dist/assets/') && k.endsWith('.css'))?.[1]

describe('fase 6', () => {
  it('lección 15: sin Autoprefixer no hay prefijos en desarrollo; con él, sí', () => {
    expect(processCssModule(start(15), 'src/css/style.css').css).not.toContain('-webkit-')
    expect(processCssModule(end(15), 'src/css/style.css').css).toContain(
      '-webkit-user-select: none;\n     -moz-user-select: none;\n          user-select: none;',
    )
  })

  it('lección 15: crear postcss.config.js sin instalar da el error real y no supera el reto', () => {
    const s = start(15)
    const vfs = run(s, [{ type: 'write', path: 'postcss.config.js', content: POSTCSS_CONFIG }])
    expect(previewDocument(vfs, 'dev').notes.join(' ')).toContain(
      "Cannot find package 'autoprefixer'",
    )
    const r = evaluateChallenge(lesson15.challenge, { type: 'edit-file', vfs, startVfs: s })
    expect(r.correct).toBe(false)
    expect(r.message).toContain('npm install -D autoprefixer')
  })

  it('lección 16: Browserslist añade -webkit-backdrop-filter en desarrollo', () => {
    expect(processCssModule(start(16), 'src/css/style.css').css).not.toContain(
      '-webkit-backdrop-filter',
    )
    expect(processCssModule(end(16), 'src/css/style.css').css).toContain('-webkit-backdrop-filter')
  })

  it('lección 17: sin Sass la vista previa da el error real; la solución lo arregla', () => {
    const s = start(17)
    expect(previewDocument(s, 'dev').notes.join(' ')).toContain(
      'Preprocessor dependency "sass-embedded" not found',
    )
    const installed = run(s, [{ type: 'command', input: 'npm install -D sass-embedded' }])
    const r = evaluateChallenge(lesson17.challenge, {
      type: 'edit-file',
      vfs: installed,
      startVfs: s,
    })
    expect(r.correct).toBe(false)
    expect(previewDocument(end(17), 'dev').notes).toEqual([])
  })

  it('lección 18 parte de la 16 (la 17 es opcional) y el build escribe #ffffff26', () => {
    expect(start(18)).toEqual(end(16))
    const css = distCss(end(18))
    expect(css?.kind === 'text' && css.content).toContain('background:#ffffff26')
  })

  it('lección 19: el build pregunta también por -webkit-backdrop-filter', () => {
    const built = run(end(19), [{ type: 'command', input: 'npm run build' }])
    const css = distCss(built)
    expect(css?.kind === 'text' && css.content).toContain(
      '@supports ((-webkit-backdrop-filter:blur(8px)) or (backdrop-filter:blur(8px)))',
    )
    expect(readText(end(19), 'src/css/style.css')).toContain('background: var(--color-texto);')
  })

  it('los builds de las lecciones 18 y 19 son idénticos a los de Vite 8.4.1 real', () => {
    const real18 =
      ':root{--color-texto:#1d1b3a;--color-acento:#c2410c;--fondo:#f7f6fb}*{box-sizing:border-box}body{color:var(--color-texto);background:var(--fondo);margin:0;font-family:system-ui,sans-serif;line-height:1.5}.cabecera{color:#fff;background:var(--color-acento);padding:2rem 1.5rem}.cabecera h1{margin:0}.logo{margin-bottom:.5rem;display:block}main{max-width:48rem;margin:0 auto;padding:1.5rem}.pie{text-align:center;color:#fff;background:var(--color-texto);padding:1rem}.menu{-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);-webkit-user-select:none;user-select:none;background:#ffffff26;border-radius:.5rem;gap:1rem;margin-top:1rem;padding:.5rem 1rem;display:flex}.menu a{color:#fff;text-decoration:none}'
    const real19 =
      ':root{--color-texto:#1d1b3a;--color-acento:#c2410c;--fondo:#f7f6fb}*{box-sizing:border-box}body{color:var(--color-texto);background:var(--fondo);margin:0;font-family:system-ui,sans-serif;line-height:1.5}.cabecera{color:#fff;background:var(--color-acento);padding:2rem 1.5rem}.cabecera h1{margin:0}.logo{margin-bottom:.5rem;display:block}main{max-width:48rem;margin:0 auto;padding:1.5rem}.pie{text-align:center;color:#fff;background:var(--color-texto);padding:1rem}.menu{background:var(--color-texto);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);-webkit-user-select:none;user-select:none;border-radius:.5rem;gap:1rem;margin-top:1rem;padding:.5rem 1rem;display:flex}@supports ((-webkit-backdrop-filter:blur(8px)) or (backdrop-filter:blur(8px))){.menu{background:#ffffff26}}.menu a{color:#fff;text-decoration:none}'
    const css18 = distCss(end(18))
    const css19 = distCss(run(end(19), [{ type: 'command', input: 'npm run build' }]))
    expect(css18?.kind === 'text' && css18.content).toBe(`${real18}
`)
    expect(css19?.kind === 'text' && css19.content).toBe(`${real19}
`)
  })
})
