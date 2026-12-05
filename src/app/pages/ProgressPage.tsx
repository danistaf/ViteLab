import { MetricsExport } from '../../components/MetricsExport'
import { PHASES, TOTAL_LESSONS } from '../../content/curriculum'
import { isPhaseComplete } from '../../engine/lessons/unlock'
import { useProgressStore } from '../../store/progress'
import styles from './Page.module.css'

export function ProgressPage() {
  const completedList = useProgressStore((s) => s.completed)
  const review = useProgressStore((s) => s.review)
  const metrics = useProgressStore((s) => s.metrics)
  const completed = new Set(completedList)
  const percent = Math.round((completed.size / TOTAL_LESSONS) * 100)
  const attempts = Object.values(metrics).reduce((sum, m) => sum + m.attempts, 0)
  const hints = Object.values(metrics).reduce((sum, m) => sum + m.hintsUsed, 0)

  return (
    <div className={styles.page}>
      <h1>Tu progreso</h1>
      <div className={styles.stats}>
        <Stat value={`${percent} %`} label="del curso" />
        <Stat value={`${completed.size}/${TOTAL_LESSONS}`} label="misiones completadas" />
        <Stat value={String(review.length)} label="para repasar" />
        <Stat value={String(attempts)} label="intentos" />
        <Stat value={String(hints)} label="pistas usadas" />
      </div>

      <section className={styles.card}>
        <h2>Logros por fase</h2>
        <ul className={styles.badges}>
          {PHASES.map((p) => {
            const earned = isPhaseComplete(p.id, completed)
            return (
              <li
                key={p.id}
                className={`${styles.badge} ${earned ? styles.badgeEarned : ''}`}
                aria-label={`Fase ${p.id}, ${p.title}: ${earned ? 'conseguido' : 'pendiente'}`}
              >
                {earned ? '🏅' : '·'} Fase {p.id}
              </li>
            )
          })}
        </ul>
      </section>

      <section className={styles.card}>
        <h2>Tus datos</h2>
        <p>
          Se guardan solo en este navegador. Puedes exportar tus métricas de aprendizaje (intentos,
          pistas y fechas) en un archivo JSON.
        </p>
        <MetricsExport />
      </section>
    </div>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className={styles.stat}>
      <span className={styles.statValue}>{value}</span>
      {label}
    </div>
  )
}
