import { Link } from 'react-router'
import { firstPendingLessonId } from '../../engine/lessons/unlock'
import { useProgressStore } from '../../store/progress'
import { APP_NAME, APP_SLOGAN, AUTHOR } from '../AppLayout'
import styles from './Page.module.css'

export function HomePage() {
  const completed = useProgressStore((s) => s.completed)
  const started = completed.length > 0
  const next = firstPendingLessonId(new Set(completed)) ?? 1

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <h1>{APP_NAME}</h1>
        <p className={styles.slogan}>{APP_SLOGAN}</p>
        <p className={styles.byline}>Creado por {AUTHOR}</p>
        <p className={styles.lead}>
          Aprende Vite construyendo un proyecto real lección a lección: simulaciones, retos y
          experimentación guiada, desde el primer <code>index.html</code> hasta la publicación en
          GitHub Pages.
        </p>
        <div className={styles.actions}>
          <Link to={`/leccion/${next}`} className="btn btn-primary">
            {started ? `Continuar en la lección ${next}` : 'Empezar el curso'}
          </Link>
          <Link to="/fases" className="btn">
            Ver las 15 fases
          </Link>
        </div>
      </section>
    </div>
  )
}
