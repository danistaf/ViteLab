import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ChallengeRunner } from '../../components/ChallengeRunner'
import { DemoView } from '../../components/DemoView'
import { PanelGrid } from '../../components/PanelGrid'
import { PresenterNotes } from '../../components/PresenterNotes'
import { PreviewFrame } from '../../components/PreviewFrame'
import { ProjectPanel } from '../../components/ProjectPanel'
import { TerminalPanel } from '../../components/TerminalPanel'
import { VerificationQuiz } from '../../components/VerificationQuiz'
import { VisualRenderer } from '../../components/visuals/VisualRenderer'
import type { AttemptState } from '../../engine/evaluator/evaluator'
import { nextLessonId, previousLessonId } from '../../engine/lessons/unlock'
import { resolveSnapshot } from '../../engine/snapshots/resolve'
import type { Lesson } from '../../engine/types'
import { lessonById } from '../../lessons'
import { useProgressStore } from '../../store/progress'
import { useProjectStore } from '../../store/project'
import { useSettingsStore } from '../../store/settings'
import styles from './LessonView.module.css'

interface LessonViewProps {
  id: number
  title: string
  phaseTitle: string
  lesson: Lesson
}

/**
 * Una lección en los cuatro paneles, con el ciclo completo:
 * pasos → demostración → reto → verificación → recompensa (desbloqueo).
 */
export function LessonView({ id, title, phaseTitle, lesson }: LessonViewProps) {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [challengeState, setChallengeState] = useState<AttemptState | null>(null)
  const [verified, setVerified] = useState<null | { revealed: boolean }>(null)
  const presenter = useSettingsStore((s) => s.presenter)
  const done = useProgressStore((s) => s.completed.includes(id))
  const review = useProgressStore((s) => s.review.includes(id))
  const { completeLesson, recordAttempt, recordHint } = useProgressStore.getState()
  const loadProject = useProjectStore((s) => s.load)

  const start = useMemo(() => resolveSnapshot(lesson.startState, lessonById), [lesson])
  const end = useMemo(() => resolveSnapshot(lesson.endState, lessonById), [lesson])

  // Cada vez que se entra en la lección, el proyecto vuelve a su instantánea de inicio
  useEffect(() => {
    loadProject(start)
  }, [start, loadProject])

  const lastStep = lesson.steps.length - 1
  const prevId = previousLessonId(id)
  const nextId = nextLessonId(id)
  const stepsDone = step === lastStep
  const challengeDone = challengeState !== null && challengeState.status !== 'pending'

  // Atajos del presentador: ←/→ pasos, RePág/AvPág lecciones, F pantalla completa
  useEffect(() => {
    if (!presenter) return
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        target?.closest(
          'input, textarea, select, [role="tab"], [role="treeitem"], [contenteditable="true"]',
        )
      )
        return
      if (e.key === 'ArrowRight') setStep((s) => Math.min(s + 1, lastStep))
      else if (e.key === 'ArrowLeft') setStep((s) => Math.max(s - 1, 0))
      else if (e.key === 'PageDown' && nextId) navigate(`/leccion/${nextId}`)
      else if (e.key === 'PageUp' && prevId) navigate(`/leccion/${prevId}`)
      else if (e.key === 'f' || e.key === 'F') {
        if (document.fullscreenElement) void document.exitFullscreen()
        else void document.documentElement.requestFullscreen?.()
      } else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [presenter, lastStep, nextId, prevId, navigate])

  const onChallengeAttempt = (correct: boolean, state: AttemptState) => {
    recordAttempt(id)
    if (!correct && state.hintsShown > 0) recordHint(id)
    setChallengeState(state)
  }

  const onVerificationDone = (revealedInQuiz: boolean) => {
    const revealed = revealedInQuiz || challengeState?.status === 'revealed'
    setVerified({ revealed })
    completeLesson(id, { review: revealed })
  }

  const current = lesson.steps[step]

  const explanation = (
    <div className={styles.explanation}>
      <p className={styles.phase}>
        {phaseTitle} · Lección {id}
      </p>
      <h1 className={styles.title}>{title}</h1>
      {lesson.placeholder && (
        <p className={styles.placeholder} role="note">
          Lección de ejemplo del motor: el contenido real de esta lección todavía no está escrito.
        </p>
      )}
      {done && (
        <p className={styles.done}>
          ✓ Ya superaste esta lección{review ? ' (marcada para repasar)' : ''}.
        </p>
      )}
      <p className={styles.objective}>
        <strong>Objetivo:</strong> {lesson.objective}
      </p>

      <div className={styles.step} aria-live="polite">
        <span className={styles.stepCount}>
          Paso {step + 1} de {lesson.steps.length}
        </span>
        <p>{current?.text}</p>
      </div>
      {current?.visual && <VisualRenderer key={`${step}-${current.visual}`} id={current.visual} />}
      <div className={styles.stepNav}>
        <button
          type="button"
          className="btn"
          disabled={step === 0}
          onClick={() => setStep((s) => s - 1)}
        >
          ← Anterior
        </button>
        <button
          type="button"
          className="btn"
          disabled={stepsDone}
          onClick={() => setStep((s) => s + 1)}
        >
          Siguiente →
        </button>
      </div>

      {(stepsDone || presenter) && (
        <section className={styles.demo} aria-label="Demostración">
          <h3 className={styles.sectionTitle}>👀 Observa</h3>
          <DemoView demo={lesson.demo} />
        </section>
      )}

      {stepsDone && <ChallengeRunner challenge={lesson.challenge} onAttempt={onChallengeAttempt} />}

      {challengeDone && !verified && (
        <VerificationQuiz
          checks={lesson.verification}
          onAttempt={() => recordAttempt(id)}
          onDone={onVerificationDone}
        />
      )}

      {verified && (
        <div className={styles.reward} role="status">
          <p>
            🏆 <strong>Misión completada.</strong>
            {verified.revealed ? ' Queda marcada para repasar.' : ''}
          </p>
          {nextId && (
            <Link to={`/leccion/${nextId}`} className="btn btn-primary">
              Desbloqueada: lección {nextId} →
            </Link>
          )}
        </div>
      )}

      <div className={styles.lessonNav}>
        <button
          type="button"
          className="btn"
          disabled={!prevId}
          onClick={() => prevId && navigate(`/leccion/${prevId}`)}
        >
          ‹ Lección anterior
        </button>
        <button
          type="button"
          className="btn"
          disabled={!nextId}
          onClick={() => nextId && navigate(`/leccion/${nextId}`)}
        >
          Lección siguiente ›
        </button>
      </div>

      {presenter && (
        <>
          <PresenterNotes notes={lesson.presenter} />
          <p className={styles.hotkeys}>
            Atajos: <kbd>←</kbd> <kbd>→</kbd> pasos · <kbd>RePág</kbd> <kbd>AvPág</kbd> lecciones ·{' '}
            <kbd>F</kbd> pantalla completa
          </p>
        </>
      )}
    </div>
  )

  return (
    <div className={styles.view}>
      <PanelGrid
        panels={[
          { id: 'explanation', title: 'Explicación', content: explanation },
          { id: 'project', title: 'Proyecto', content: <ProjectPanel start={start} end={end} /> },
          { id: 'terminal', title: 'Terminal', simulated: true, content: <TerminalPanel /> },
          { id: 'preview', title: 'Vista previa', simulated: true, content: <PreviewFrame /> },
        ]}
      />
    </div>
  )
}
