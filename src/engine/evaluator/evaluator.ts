/**
 * Evaluador de retos y verificaciones: respuesta inmediata, hasta 3 intentos
 * con pistas progresivas y, después, la solución razonada.
 */
import type { Challenge, Check, ProjectSnapshot } from '../types'
import { readText } from '../vfs/vfs'
import { runValidator } from '../validators/validators'

export const MAX_ATTEMPTS = 3

export type ChallengeAnswer =
  | { type: 'terminal'; history: string[] }
  | { type: 'edit-file'; vfs: ProjectSnapshot; startVfs: ProjectSnapshot }
  | { type: 'arrange'; order: string[] }
  | { type: 'predict'; choice: number }
  | { type: 'config'; vfs: ProjectSnapshot }

export interface Evaluation {
  correct: boolean
  message?: string
}

const normalizeCommand = (c: string) => c.trim().replace(/\s+/g, ' ')

/** Un esperado que empieza por "re:" es una expresión regular (para mensajes libres de commit) */
const matchesOne = (cmd: string, expected: string) => {
  if (!expected.startsWith('re:')) return cmd === normalizeCommand(expected)
  try {
    return new RegExp(expected.slice(3)).test(cmd)
  } catch {
    return false
  }
}

const matchesExpected = (cmd: string, expected: string | string[]) =>
  (Array.isArray(expected) ? expected : [expected]).some((e) => matchesOne(cmd, e))

/**
 * Los comandos esperados deben aparecer en el historial, en ese orden (puede haber otros
 * entre medias). Cada esperado puede ser una lista de alternativas válidas.
 */
export function containsInOrder(history: string[], expected: (string | string[])[]): boolean {
  let i = 0
  for (const cmd of history.map(normalizeCommand)) {
    if (i < expected.length && matchesExpected(cmd, expected[i]!)) i++
  }
  return i === expected.length
}

/** ¿Aparece la clave en un archivo de configuración? (base: … en JS, VITE_X= en .env) */
export function hasConfigKey(content: string, key: string): boolean {
  const k = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(^|[\\s{,])["']?${k}["']?\\s*[:=]`, 'm').test(content)
}

export function evaluateChallenge(challenge: Challenge, answer: ChallengeAnswer): Evaluation {
  if (challenge.type !== answer.type) return { correct: false, message: 'Respuesta de otro tipo.' }
  switch (challenge.type) {
    case 'terminal': {
      const a = answer as Extract<ChallengeAnswer, { type: 'terminal' }>
      const ok = containsInOrder(a.history, challenge.expected)
      let done = 0
      while (
        done < challenge.expected.length &&
        containsInOrder(a.history, challenge.expected.slice(0, done + 1))
      )
        done++
      return {
        correct: ok,
        message: ok
          ? undefined
          : `Llevas ${done} de ${challenge.expected.length} comandos necesarios.`,
      }
    }
    case 'edit-file': {
      const a = answer as Extract<ChallengeAnswer, { type: 'edit-file' }>
      const r = runValidator(challenge.validator, {
        content: readText(a.vfs, challenge.file),
        original: readText(a.startVfs, challenge.file),
        vfs: a.vfs,
      })
      return { correct: r.ok, message: r.ok ? undefined : r.message }
    }
    case 'arrange': {
      const a = answer as Extract<ChallengeAnswer, { type: 'arrange' }>
      const ok =
        a.order.length === challenge.correctOrder.length &&
        a.order.every((item, i) => item === challenge.correctOrder[i])
      const wrong = a.order.filter((item, i) => item !== challenge.correctOrder[i]).length
      return { correct: ok, message: ok ? undefined : `${wrong} elementos no están en su sitio.` }
    }
    case 'predict': {
      const a = answer as Extract<ChallengeAnswer, { type: 'predict' }>
      return { correct: a.choice === challenge.answer }
    }
    case 'config': {
      const a = answer as Extract<ChallengeAnswer, { type: 'config' }>
      const content = readText(a.vfs, challenge.file)
      if (content === undefined) return { correct: false, message: `No existe ${challenge.file}.` }
      const missing = challenge.requiredKeys.filter((k) => !hasConfigKey(content, k))
      return {
        correct: missing.length === 0,
        message: missing.length ? `Falta configurar: ${missing.join(', ')}.` : undefined,
      }
    }
  }
}

export function evaluateCheck(check: Check, choice: number): Evaluation {
  return { correct: check.answer === choice }
}

export type AttemptStatus = 'pending' | 'passed' | 'revealed'

export interface AttemptState {
  attempts: number
  /** Pistas visibles (una más por cada fallo, hasta 3) */
  hintsShown: number
  status: AttemptStatus
}

export const initialAttempt: AttemptState = { attempts: 0, hintsShown: 0, status: 'pending' }

/**
 * Registra un intento. Tras cada fallo aparece la siguiente pista;
 * al tercer fallo se muestra la solución y se puede continuar ("para repasar").
 */
export function registerAttempt(state: AttemptState, correct: boolean): AttemptState {
  if (state.status !== 'pending') return state
  const attempts = state.attempts + 1
  if (correct) return { ...state, attempts, status: 'passed' }
  return {
    attempts,
    hintsShown: Math.min(attempts, MAX_ATTEMPTS),
    status: attempts >= MAX_ATTEMPTS ? 'revealed' : 'pending',
  }
}
