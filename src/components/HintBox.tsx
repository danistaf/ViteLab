import type { AttemptState } from '../engine/evaluator/evaluator'
import type { Hints } from '../engine/types'
import styles from './Challenge.module.css'

interface HintBoxProps {
  state: AttemptState
  hints: Hints
  feedback?: string
  /** Solución razonada, visible al agotar los intentos */
  solution: string
}

/** Respuesta inmediata, pistas progresivas y solución razonada tras 3 intentos. */
export function HintBox({ state, hints, feedback, solution }: HintBoxProps) {
  if (state.status === 'passed') {
    return (
      <p className={styles.success} role="status">
        ✓ ¡Correcto!{state.attempts === 1 ? ' A la primera.' : ` En ${state.attempts} intentos.`}
      </p>
    )
  }
  if (state.attempts === 0) return null
  return (
    <div role="status" aria-live="polite">
      {state.status === 'pending' && (
        <p className={styles.error}>
          ✗ Todavía no.{feedback ? ` ${feedback}` : ''} Te quedan {3 - state.attempts} intentos.
        </p>
      )}
      <ol className={styles.hints}>
        {hints.slice(0, state.hintsShown).map((h, i) => (
          <li key={i}>
            <strong>Pista {i + 1}:</strong> {h}
          </li>
        ))}
      </ol>
      {state.status === 'revealed' && (
        <div className={styles.solution}>
          <strong>Solución razonada:</strong> {solution}
          <p className={styles.review}>
            Puedes continuar; la lección quedará marcada «para repasar».
          </p>
        </div>
      )}
    </div>
  )
}
