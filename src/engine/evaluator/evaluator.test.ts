import { describe, expect, it } from 'vitest'
import type { Challenge, Check, Hints } from '../types'
import { writeText } from '../vfs/vfs'
import { runValidator } from '../validators/validators'
import {
  containsInOrder,
  evaluateChallenge,
  evaluateCheck,
  hasConfigKey,
  initialAttempt,
  registerAttempt,
} from './evaluator'

const hints: Hints = ['1', '2', '3']
const base = { prompt: '', hints, solution: { explanation: '', actions: [] } }

describe('evaluador de retos', () => {
  it('terminal: comandos esperados en orden, con otros entre medias', () => {
    expect(
      containsInOrder(
        ['ls', 'npm install', 'clear', 'npm run dev'],
        ['npm install', 'npm run dev'],
      ),
    ).toBe(true)
    expect(containsInOrder(['npm run dev', 'npm install'], ['npm install', 'npm run dev'])).toBe(
      false,
    )
    const ch: Challenge = { ...base, type: 'terminal', expected: ['npm install', 'npm run dev'] }
    const r = evaluateChallenge(ch, { type: 'terminal', history: ['npm   install'] })
    expect(r.correct).toBe(false)
    expect(r.message).toContain('1 de 2')
  })

  it('edit-file: usa validadores registrados', () => {
    const start = writeText({}, 'src/style.css', 'h1 { color: black }')
    const ch: Challenge = {
      ...base,
      type: 'edit-file',
      file: 'src/style.css',
      validator: 'changed && contains:color: red',
    }
    expect(evaluateChallenge(ch, { type: 'edit-file', vfs: start, startVfs: start }).correct).toBe(
      false,
    )
    const edited = writeText(start, 'src/style.css', 'h1 {\n  color:   RED }')
    expect(evaluateChallenge(ch, { type: 'edit-file', vfs: edited, startVfs: start }).correct).toBe(
      true,
    )
    expect(runValidator('desconocido', { content: '', original: '', vfs: {} }).ok).toBe(false)
  })

  it('arrange y predict', () => {
    const arrange: Challenge = {
      ...base,
      type: 'arrange',
      items: ['b', 'a'],
      correctOrder: ['a', 'b'],
    }
    expect(evaluateChallenge(arrange, { type: 'arrange', order: ['a', 'b'] }).correct).toBe(true)
    expect(evaluateChallenge(arrange, { type: 'arrange', order: ['b', 'a'] }).correct).toBe(false)
    const predict: Challenge = {
      ...base,
      type: 'predict',
      question: '',
      options: ['x', 'y'],
      answer: 1,
    }
    expect(evaluateChallenge(predict, { type: 'predict', choice: 1 }).correct).toBe(true)
    const check: Check = { question: '', options: ['x', 'y'], answer: 0, explanation: '', hints }
    expect(evaluateCheck(check, 1).correct).toBe(false)
  })

  it('config: claves en vite.config.js y en .env', () => {
    expect(hasConfigKey("export default defineConfig({ base: '/repo/' })", 'base')).toBe(true)
    expect(hasConfigKey('// database: no', 'base')).toBe(false)
    expect(hasConfigKey('VITE_API_URL=https://x', 'VITE_API_URL')).toBe(true)
    const ch: Challenge = {
      ...base,
      type: 'config',
      file: 'vite.config.js',
      requiredKeys: ['base'],
    }
    expect(evaluateChallenge(ch, { type: 'config', vfs: {} }).correct).toBe(false)
  })
})

describe('intentos y pistas', () => {
  it('cada fallo muestra una pista más y al tercero se revela la solución', () => {
    let s = registerAttempt(initialAttempt, false)
    expect(s).toEqual({ attempts: 1, hintsShown: 1, status: 'pending' })
    s = registerAttempt(registerAttempt(s, false), false)
    expect(s).toEqual({ attempts: 3, hintsShown: 3, status: 'revealed' })
    expect(registerAttempt(s, true)).toBe(s)
  })

  it('acertar al segundo intento', () => {
    const s = registerAttempt(registerAttempt(initialAttempt, false), true)
    expect(s.status).toBe('passed')
    expect(s.attempts).toBe(2)
  })
})

describe('alternativas y validadores de estructura (Hito 3)', () => {
  it('un comando esperado puede tener alternativas', () => {
    const expected = [['npm install', 'npm i'], 'npm run dev']
    expect(containsInOrder(['npm i', 'npm run dev'], expected)).toBe(true)
    expect(containsInOrder(['npm install', 'npm run dev'], expected)).toBe(true)
    expect(containsInOrder(['npm run dev'], expected)).toBe(false)
  })

  it('un esperado con re: acepta mensajes libres', () => {
    const expected = ['re:^git commit -m ".+"$']
    expect(containsInOrder(['git commit -m "feat: menú"'], expected)).toBe(true)
    expect(containsInOrder(['git commit'], expected)).toBe(false)
  })

  const vfs = writeText(
    writeText(
      { 'src/assets/images': { kind: 'dir' } },
      'index.html',
      '<script type="module" src="/src/js/main.js"></script>',
    ),
    'src/js/main.js',
    "import '../css/style.css'",
  )
  const input = { content: undefined, original: undefined, vfs }

  it('file-exists, file-missing y dir-exists', () => {
    expect(runValidator('file-exists:src/js/main.js', input).ok).toBe(true)
    expect(runValidator('file-missing:src/main.js', input).ok).toBe(true)
    expect(runValidator('file-missing:src/js', input).ok).toBe(false)
    expect(runValidator('dir-exists:src/assets/images', input).ok).toBe(true)
    expect(runValidator('dir-exists:src/css', input).message).toBe('Falta la carpeta src/css/.')
  })

  it('no-broken-refs y reachable', () => {
    const broken = runValidator('no-broken-refs', input)
    expect(broken.ok).toBe(false)
    expect(broken.message).toContain('../css/style.css')
    expect(runValidator('reachable:src/js/main.js', input).ok).toBe(true)
    const fixed = { ...input, vfs: writeText(vfs, 'src/css/style.css', 'h1{}') }
    expect(runValidator('no-broken-refs && reachable:src/css/style.css', fixed).ok).toBe(true)
  })
})
