import { useCallback, useEffect, useMemo, useState } from 'react'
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
import { loadedLesson } from '../../lessons/registry'
import { contentHash } from '../../engine/simulator/hash'
import { useDraftsStore, type ChallengeDraft, type QuizDraft } from '../../store/lessonDrafts'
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
  // Lo que el alumno ya había hecho en esta lección (se lee una vez, al entrar)
  // Si el contenido de la lección ha cambiado desde que se guardó, el borrador no sirve
  const version = useMemo(() => contentHash(JSON.stringify(lesson)), [lesson])
  const [draft, setDraft] = useState(() => {
    const saved = useDraftsStore.getState().drafts[id]
    if (saved && saved.version !== version) {
      useDraftsStore.getState().clearDraft(id)
      return undefined
    }
    return saved
  })
  const [step, setStep] = useState(() => Math.min(draft?.step ?? 0, lesson.steps.length - 1))
  const [challengeState, setChallengeState] = useState<AttemptState | null>(
    draft?.challenge?.state ?? null,
  )
  const [verified, setVerified] = useState<null | { revealed: boolean }>(draft?.verified ?? null)
  const [generation, setGeneration] = useState(0)
  const saveDraft = useDraftsStore((s) => s.saveDraft)
  const presenter = useSettingsStore((s) => s.presenter)
  const done = useProgressStore((s) => s.completed.includes(id))
  const review = useProgressStore((s) => s.review.includes(id))
  const { completeLesson, recordAttempt, recordHint } = useProgressStore.getState()
  const loadProject = useProjectStore((s) => s.load)

  const start = useMemo(() => resolveSnapshot(lesson.startState, loadedLesson), [lesson])
  const end = useMemo(() => resolveSnapshot(lesson.endState, loadedLesson), [lesson])

  // Al entrar en la lección se carga su instantánea de inicio o, si la había empezado,
  // el proyecto y la terminal tal como los dejó el alumno
  const savedProject = draft?.project
  useEffect(() => {
    loadProject(start, savedProject)
  }, [start, savedProject, loadProject])

  // Guarda el progreso dentro de la lección para poder salir y volver
  useEffect(() => {
    return useProjectStore.subscribe((s) => {
      if (s.startVfs !== start) return
      saveDraft(id, {
        project: { vfs: s.vfs, session: s.session, lines: s.lines, history: s.history },
      })
    })
  }, [id, start, saveDraft])
  useEffect(() => saveDraft(id, { step, version }), [id, step, version, saveDraft])
  useEffect(() => saveDraft(id, { verified: verified ?? undefined }), [id, verified, saveDraft])
  const onChallengeChange = useCallback(
    (challenge: ChallengeDraft) => saveDraft(id, { challenge }),
    [id, saveDraft],
  )
  const onQuizChange = useCallback((quiz: QuizDraft) => saveDraft(id, { quiz }), [id, saveDraft])

  /** Borra lo hecho en la lección y empieza otra vez desde el paso 1 */
  const restartLesson = () => {
    useDraftsStore.getState().clearDraft(id)
    setDraft(undefined)
    setStep(0)
    setChallengeState(null)
    setVerified(null)
    setGeneration((g) => g + 1)
    loadProject(start)
  }
  const resumed = !!draft && (draft.step > 0 || !!draft.project?.history.length)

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
      {resumed && (
        <p className={styles.resumed} role="note">
          Continúas donde lo dejaste.{' '}
          <button type="button" className={styles.linkButton} onClick={restartLesson}>
            Empezar la lección desde cero
          </button>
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
          <h2 className={styles.sectionTitle}>👀 Observa</h2>
          <DemoView demo={lesson.demo} />
        </section>
      )}

      {stepsDone && (
        <ChallengeRunner
          key={`reto-${generation}`}
          challenge={lesson.challenge}
          onAttempt={onChallengeAttempt}
          initial={draft?.challenge}
          onChange={onChallengeChange}
        />
      )}

      {challengeDone && !verified && (
        <VerificationQuiz
          key={`verificacion-${generation}`}
          checks={lesson.verification}
          onAttempt={() => recordAttempt(id)}
          onDone={onVerificationDone}
          initial={draft?.quiz}
          onChange={onQuizChange}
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
