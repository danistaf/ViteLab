import type { PresenterNotes as Notes } from '../engine/types'
import styles from './PresenterNotes.module.css'

/** Notas de la lección para quien presenta. Solo visibles en modo presentador. */
export function PresenterNotes({ notes }: { notes: Notes }) {
  return (
    <aside className={styles.notes} aria-label="Notas del presentador">
      <h3 className={styles.heading}>
        Notas del presentador <span className={styles.minutes}>⏱ {notes.minutes} min</span>
      </h3>
      <dl className={styles.list}>
        <dt>Idea clave</dt>
        <dd>{notes.keyIdea}</dd>
        <dt>Demo en vivo</dt>
        <dd>{notes.liveDemo}</dd>
        <dt>Error típico</dt>
        <dd>{notes.commonMistake}</dd>
      </dl>
    </aside>
  )
}
