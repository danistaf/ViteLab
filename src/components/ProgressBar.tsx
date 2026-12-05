import { useMemo } from 'react'
import { PHASES, TOTAL_LESSONS } from '../content/curriculum'
import { isPhaseComplete } from '../engine/lessons/unlock'
import { useProgressStore } from '../store/progress'
import styles from './ProgressBar.module.css'

/** Progreso del curso: porcentaje, misiones completadas y logros de fase. */
export function ProgressBar() {
  const completed = useProgressStore((s) => s.completed)
  const done = completed.length
  const percent = Math.round((done / TOTAL_LESSONS) * 100)
  const achievements = useMemo(() => {
    const set = new Set(completed)
    return PHASES.filter((p) => isPhaseComplete(p.id, set)).length
  }, [completed])

  return (
    <div className={styles.wrapper}>
      <div
        className={styles.bar}
        role="progressbar"
        aria-label="Progreso del curso"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${percent} %, ${done} de ${TOTAL_LESSONS} misiones`}
      >
        <div className={styles.fill} style={{ width: `${percent}%` }} />
      </div>
      <span className={styles.text}>
        <strong>{percent} %</strong>
        <span className={styles.detail}>
          {' '}
          · {done}/{TOTAL_LESSONS} misiones · {achievements} 🏅
        </span>
      </span>
    </div>
  )
}
