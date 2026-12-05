import { Link } from 'react-router'
import { PHASES, lessonsOfPhase } from '../../content/curriculum'
import { isPhaseComplete, isUnlocked } from '../../engine/lessons/unlock'
import { getLessonContent } from '../../lessons'
import { useProgressStore } from '../../store/progress'
import { selectFree, useSettingsStore } from '../../store/settings'
import styles from './Page.module.css'

/** Mapa del curso. En modo presentador añade el resumen de minutos por fase. */
export function PhasesPage() {
  const completedList = useProgressStore((s) => s.completed)
  const review = useProgressStore((s) => s.review)
  const free = useSettingsStore(selectFree)
  const presenter = useSettingsStore((s) => s.presenter)
  const completed = new Set(completedList)

  return (
    <div className={styles.page}>
      <h1>Fases del curso</h1>
      <p>Itinerario núcleo: fases 1 a 8, 12 y 15. Itinerario avanzado: fases 9 a 11, 13 y 14.</p>
      {PHASES.map((phase) => {
        const lessons = lessonsOfPhase(phase.id)
        // Solo cuentan las lecciones ya escritas (no la ficticia del Hito 1)
        const minutes = lessons.reduce((sum, l) => {
          const content = getLessonContent(l.id)
          return sum + (content && !content.placeholder ? content.presenter.minutes : 0)
        }, 0)
        const achieved = isPhaseComplete(phase.id, completed)
        return (
          <section key={phase.id} className={styles.card} aria-labelledby={`fase-${phase.id}`}>
            <div className={styles.phaseHeader}>
              <h2 id={`fase-${phase.id}`}>
                {achieved && <span aria-label="Logro conseguido">🏅 </span>}
                Fase {phase.id}. {phase.title}
              </h2>
              <span
                className={`${styles.tag} ${phase.track === 'advanced' ? styles.tagAdvanced : ''}`}
              >
                {phase.track === 'core' ? 'Núcleo' : 'Avanzado'}
              </span>
            </div>
            {presenter && (
              <p className={styles.tag} style={{ display: 'inline-block', marginTop: 8 }}>
                {lessons.length} lecciones ·{' '}
                {minutes > 0
                  ? `≈ ${minutes} min (según las notas del presentador)`
                  : 'minutos pendientes: lecciones aún sin escribir'}
              </p>
            )}
            <ul className={styles.lessonList}>
              {lessons.map((l) => {
                const open = isUnlocked(l.id, { completed, free })
                const done = completed.has(l.id)
                const status = done ? (review.includes(l.id) ? '↺' : '✓') : open ? '○' : '🔒'
                const label = `${l.id}. ${l.title}${l.optional ? ' (opcional)' : ''}`
                return (
                  <li key={l.id}>
                    {open ? (
                      <Link to={`/leccion/${l.id}`}>
                        <span className={styles.status} aria-hidden="true">
                          {status}
                        </span>
                        {label}
                        {done && <span className="visually-hidden"> (superada)</span>}
                      </Link>
                    ) : (
                      <span className={styles.locked}>
                        <span className={styles.status} aria-hidden="true">
                          {status}
                        </span>
                        {label}
                        <span className="visually-hidden"> (bloqueada)</span>
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
