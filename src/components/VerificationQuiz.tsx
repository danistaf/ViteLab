import { useEffect, useState } from 'react'
import {
  evaluateCheck,
  initialAttempt,
  registerAttempt,
  type AttemptState,
} from '../engine/evaluator/evaluator'
import type { Check } from '../engine/types'
import type { QuizDraft } from '../store/lessonDrafts'
import { HintBox } from './HintBox'
import styles from './Challenge.module.css'

interface VerificationQuizProps {
  checks: Check[]
  onAttempt: (correct: boolean) => void
  /** Se llama cuando todas las preguntas están resueltas (acertadas o reveladas) */
  onDone: (anyRevealed: boolean) => void
  /** Por dónde iba el alumno, para continuar */
  initial?: QuizDraft
  onChange?: (draft: QuizDraft) => void
}

/** Verificación de comprensión: una pregunta tras otra, cada una con sus 3 intentos. */
export function VerificationQuiz({
  checks,
  onAttempt,
  onDone,
  initial,
  onChange,
}: VerificationQuizProps) {
  const [index, setIndex] = useState(initial?.index ?? 0)
  const [revealed, setRevealed] = useState(initial?.revealed ?? false)
  const [state, setState] = useState<AttemptState>(initial?.state ?? initialAttempt)
  const [choice, setChoice] = useState<number | null>(initial?.choice ?? null)

  useEffect(() => {
    onChange?.({ index, revealed, state, choice })
  }, [index, revealed, state, choice, onChange])
  const check = checks[index]
  if (!check) return null

  const done = state.status !== 'pending'
  const last = index === checks.length - 1

  const submit = () => {
    if (choice === null) return
    const result = evaluateCheck(check, choice)
    const next = registerAttempt(state, result.correct)
    setState(next)
    onAttempt(result.correct)
    if (next.status !== 'pending' && last) onDone(revealed || next.status === 'revealed')
  }

  const advance = () => {
    setRevealed(revealed || state.status === 'revealed')
    setIndex(index + 1)
    setState(initialAttempt)
    setChoice(null)
  }

  return (
    <section className={styles.challenge} aria-labelledby="verificacion-titulo">
      <h2 id="verificacion-titulo" className={styles.heading}>
        ✅ Verificación {index + 1}/{checks.length}
      </h2>
      <fieldset className={styles.options} disabled={done}>
        <legend>{check.question}</legend>
        {check.options.map((opt, i) => (
          <label key={i} className={styles.option}>
            <input
              type="radio"
              name={`check-${index}`}
              checked={choice === i}
              onChange={() => setChoice(i)}
            />
            {opt}
          </label>
        ))}
      </fieldset>
      {!done && (
        <button
          type="button"
          className="btn btn-primary"
          onClick={submit}
          disabled={choice === null}
        >
          Comprobar respuesta
        </button>
      )}
      <HintBox state={state} hints={check.hints} solution={check.explanation} />
      {done && state.status === 'passed' && <p className={styles.help}>{check.explanation}</p>}
      {done && !last && (
        <button type="button" className="btn" onClick={advance}>
          Siguiente pregunta →
        </button>
      )}
    </section>
  )
}
