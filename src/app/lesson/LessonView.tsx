import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { PanelGrid } from '../../components/PanelGrid'
import { PresenterNotes } from '../../components/PresenterNotes'
import { nextLessonId, previousLessonId } from '../../engine/lessons/unlock'
import type { Lesson } from '../../engine/types'
import { useProgressStore } from '../../store/progress'
import { useSettingsStore } from '../../store/settings'
import styles from './LessonView.module.css'

interface LessonViewProps {
  id: number
  title: string
  phaseTitle: string
  lesson: Lesson
}

/** Una lección en los cuatro paneles. Hito 1: solo layout con una lección ficticia. */
export function LessonView({ id, title, phaseTitle, lesson }: LessonViewProps) {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const presenter = useSettingsStore((s) => s.presenter)
  const done = useProgressStore((s) => s.completed.includes(id))
  const completeLesson = useProgressStore((s) => s.completeLesson)

  const lastStep = lesson.steps.length - 1
  const prevId = previousLessonId(id)
  const nextId = nextLessonId(id)

  // Atajos del presentador: ←/→ pasos, RePág/AvPág lecciones, F pantalla completa
  useEffect(() => {
    if (!presenter) return
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        target?.closest('input, textarea, select, [role="tab"], [contenteditable="true"]')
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

  const current = lesson.steps[step]

  const explanation = (
    <div className={styles.explanation}>
      <p className={styles.phase}>
        {phaseTitle} · Lección {id}
      </p>
      <h1 className={styles.title}>{title}</h1>
      {lesson.placeholder && (
        <p className={styles.placeholder} role="note">
          Contenido de prueba: esta lección todavía no está escrita.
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
          disabled={step === lastStep}
          onClick={() => setStep((s) => s + 1)}
        >
          Siguiente →
        </button>
      </div>

      <div className={styles.complete}>
        {done ? (
          <p className={styles.done}>✓ Lección superada</p>
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => completeLesson(id)}>
            Marcar como superada (prueba)
          </button>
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
          {
            id: 'project',
            title: 'Proyecto',
            content: <Pending text="Aquí irán el árbol de archivos y el editor." />,
          },
          {
            id: 'terminal',
            title: 'Terminal',
            simulated: true,
            content: <Pending text="Aquí irá la terminal simulada." />,
          },
          {
            id: 'preview',
            title: 'Vista previa',
            simulated: true,
            content: <Pending text="Aquí irá la vista previa del proyecto." />,
          },
        ]}
      />
    </div>
  )
}

function Pending({ text }: { text: string }) {
  return <p className={styles.pending}>{text}</p>
}
