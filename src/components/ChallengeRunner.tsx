import { useEffect, useState } from 'react'
import {
  evaluateChallenge,
  initialAttempt,
  registerAttempt,
  type AttemptState,
  type ChallengeAnswer,
} from '../engine/evaluator/evaluator'
import type { Challenge } from '../engine/types'
import type { ChallengeDraft } from '../store/lessonDrafts'
import { useProjectStore } from '../store/project'
import { HintBox } from './HintBox'
import styles from './Challenge.module.css'

interface ChallengeRunnerProps {
  challenge: Challenge
  onAttempt: (correct: boolean, state: AttemptState) => void
  /** Lo que el alumno ya había hecho en este reto, para continuar */
  initial?: ChallengeDraft
  /** Avisa de cada cambio para poder guardarlo */
  onChange?: (draft: ChallengeDraft) => void
}

/** Muestra el reto según su tipo, lo evalúa y gestiona intentos y pistas. */
export function ChallengeRunner({ challenge, onAttempt, initial, onChange }: ChallengeRunnerProps) {
  const [state, setState] = useState<AttemptState>(initial?.state ?? initialAttempt)
  const [feedback, setFeedback] = useState<string | undefined>(initial?.feedback)
  const [choice, setChoice] = useState<number | null>(initial?.choice ?? null)
  const [order, setOrder] = useState<string[]>(
    initial?.order.length ? initial.order : challenge.type === 'arrange' ? challenge.items : [],
  )

  useEffect(() => {
    onChange?.({ state, feedback, choice, order })
  }, [state, feedback, choice, order, onChange])

  const done = state.status !== 'pending'

  const check = () => {
    const { vfs, startVfs, history } = useProjectStore.getState()
    let answer: ChallengeAnswer
    switch (challenge.type) {
      case 'terminal':
        answer = { type: 'terminal', history }
        break
      case 'edit-file':
        answer = { type: 'edit-file', vfs, startVfs }
        break
      case 'config':
        answer = { type: 'config', vfs }
        break
      case 'arrange':
        answer = { type: 'arrange', order }
        break
      case 'predict':
        if (choice === null) return
        answer = { type: 'predict', choice }
        break
    }
    const result = evaluateChallenge(challenge, answer)
    const next = registerAttempt(state, result.correct)
    setState(next)
    setFeedback(result.message)
    // Los retos de ordenar o predecir no tocan el proyecto: al terminarlos, su resultado
    // (si lo tiene, como un archivo de configuración) se añade al proyecto
    if (
      next.status !== 'pending' &&
      (challenge.type === 'arrange' || challenge.type === 'predict') &&
      challenge.solution.actions.length > 0
    ) {
      useProjectStore.getState().apply(challenge.solution.actions)
    }
    onAttempt(result.correct, next)
  }

  const moveItem = (i: number, delta: number) => {
    setOrder((o) => {
      const j = i + delta
      if (j < 0 || j >= o.length) return o
      const copy = [...o]
      ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
      return copy
    })
  }

  return (
    <section className={styles.challenge} aria-labelledby="reto-titulo">
      <h3 id="reto-titulo" className={styles.heading}>
        🎯 Reto
      </h3>
      <p>{challenge.prompt}</p>

      {challenge.type === 'terminal' && (
        <p className={styles.help}>Escribe los comandos en la terminal y pulsa «Comprobar».</p>
      )}
      {challenge.type === 'edit-file' && (
        <p className={styles.help}>
          Trabaja en el panel Proyecto (archivo principal: <code>{challenge.file}</code>) y pulsa
          «Comprobar».
        </p>
      )}
      {challenge.type === 'config' && (
        <p className={styles.help}>
          Configura <code>{challenge.file}</code> en el panel Proyecto y pulsa «Comprobar».
        </p>
      )}

      {challenge.type === 'predict' && (
        <fieldset className={styles.options} disabled={done}>
          <legend>{challenge.question}</legend>
          {challenge.options.map((opt, i) => (
            <label key={i} className={styles.option}>
              <input
                type="radio"
                name="reto"
                checked={choice === i}
                onChange={() => setChoice(i)}
              />
              {opt}
            </label>
          ))}
        </fieldset>
      )}

      {challenge.type === 'arrange' && (
        <ol className={styles.arrange} aria-label="Elementos para ordenar">
          {order.map((item, i) => (
            <li key={item}>
              <span>{item}</span>
              <span className={styles.arrangeButtons}>
                <button
                  type="button"
                  className="btn"
                  disabled={done || i === 0}
                  onClick={() => moveItem(i, -1)}
                  aria-label={`Subir «${item}»`}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="btn"
                  disabled={done || i === order.length - 1}
                  onClick={() => moveItem(i, 1)}
                  aria-label={`Bajar «${item}»`}
                >
                  ↓
                </button>
              </span>
            </li>
          ))}
        </ol>
      )}

      {!done && (
        <button
          type="button"
          className="btn btn-primary"
          onClick={check}
          disabled={challenge.type === 'predict' && choice === null}
        >
          Comprobar
        </button>
      )}
      <HintBox
        state={state}
        hints={challenge.hints}
        feedback={feedback}
        solution={challenge.solution.explanation}
      />
    </section>
  )
}
