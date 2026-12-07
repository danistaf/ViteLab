import { Link, useParams } from 'react-router'
import { getOutline, getPhase } from '../../content/curriculum'
import { firstPendingLessonId, isUnlocked } from '../../engine/lessons/unlock'
import { loadedLesson } from '../../lessons/registry'
import { useProgressStore } from '../../store/progress'
import { selectFree, useSettingsStore } from '../../store/settings'
import { LessonView } from '../lesson/LessonView'
import styles from './Page.module.css'

export function LessonPage() {
  const { id: rawId } = useParams()
  const id = Number(rawId)
  const outline = getOutline(id)
  const completedList = useProgressStore((s) => s.completed)
  const free = useSettingsStore(selectFree)

  if (!outline) {
    return (
      <div className={styles.page}>
        <h1>Esa lección no existe</h1>
        <p>
          El curso tiene lecciones de la 1 a la 58. <Link to="/fases">Ver todas las fases</Link>
        </p>
      </div>
    )
  }

  const completed = new Set(completedList)
  if (!isUnlocked(id, { completed, free })) {
    const next = firstPendingLessonId(completed) ?? 1
    return (
      <div className={styles.page}>
        <h1>🔒 Lección {id} bloqueada</h1>
        <p>
          Supera antes las lecciones anteriores, o activa <strong>Sin bloqueos</strong> en la barra
          superior para explorar libremente.
        </p>
        <Link to={`/leccion/${next}`} className="btn btn-primary">
          Ir a la lección {next}
        </Link>
      </div>
    )
  }

  const lesson = loadedLesson(id)
  if (!lesson) {
    return (
      <div className={styles.page}>
        <h1>No se pudo cargar la lección {id}</h1>
        <p>Comprueba la conexión y vuelve a intentarlo.</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          Reintentar
        </button>
      </div>
    )
  }

  return (
    <LessonView
      key={id}
      id={id}
      title={outline.title}
      phaseTitle={`Fase ${outline.phase}. ${getPhase(outline.phase)?.title ?? ''}`}
      lesson={lesson}
    />
  )
}
