import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router'
import { getOutline } from '../../content/curriculum'
import { FileTree } from '../../components/FileTree'
import { previewDocument } from '../../engine/preview/previewDocument'
import { entrySize } from '../../engine/vfs/vfs'
import { loadedLesson, loadLesson } from '../../lessons/registry'
import { useProgressStore } from '../../store/progress'
import { stopView, TIMELINE_STOPS } from '../timeline/timelineModel'
import pageStyles from './Page.module.css'
import styles from './TimelinePage.module.css'

type Loading = 'loading' | 'ready' | 'error'

/**
 * Timeline del proyecto: recorre mi-web desde que se crea hasta la versión final.
 * Solo lectura: árbol de archivos, cambios respecto a la parada anterior y vista previa.
 */
export function TimelinePage() {
  const [state, setState] = useState<Loading>('loading')
  const [attempt, setAttempt] = useState(0)
  const [index, setIndex] = useState(0)
  const completed = useProgressStore((s) => s.completed)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    let alive = true
    Promise.all(TIMELINE_STOPS.map((s) => loadLesson(s.lesson))).then(
      () => alive && setState('ready'),
      () => alive && setState('error'),
    )
    return () => {
      alive = false
    }
  }, [attempt])

  const stop = TIMELINE_STOPS[index] ?? TIMELINE_STOPS[0]!

  const go = (next: number) => {
    const clamped = Math.max(0, Math.min(TIMELINE_STOPS.length - 1, next))
    setIndex(clamped)
    buttons.current[clamped]?.focus()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const keys: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: TIMELINE_STOPS.length - 1,
    }
    const next = keys[e.key]
    if (next === undefined) return
    e.preventDefault()
    go(next)
  }

  return (
    <div className={styles.page}>
      <h1>Timeline del proyecto</h1>
      <p className={styles.intro}>
        Así crece <strong>mi-web</strong> a lo largo del curso, desde la plantilla de Vite hasta la
        web publicada. Cada parada es el proyecto al terminar una lección. Las paradas avanzadas son
        desvíos del itinerario núcleo.
      </p>

      <ol className={styles.stops} aria-label="Paradas del proyecto" onKeyDown={onKeyDown}>
        {TIMELINE_STOPS.map((s, i) => (
          <li key={s.lesson} className={styles.stopItem} data-track={s.track}>
            <button
              ref={(el) => {
                buttons.current[i] = el
              }}
              type="button"
              className={styles.stop}
              aria-current={i === index ? 'step' : undefined}
              tabIndex={i === index ? 0 : -1}
              onClick={() => setIndex(i)}
            >
              <span className={styles.stopLesson}>
                L{s.lesson}
                {completed.includes(s.lesson) && <span aria-label=" (superada)"> ✓</span>}
              </span>
              <span className={styles.stopTitle}>{s.headline}</span>
              {s.track === 'advanced' && <span className={pageStyles.tag}>Avanzado</span>}
            </button>
          </li>
        ))}
      </ol>
      <p className={styles.keys}>Usa las flechas para moverte entre paradas.</p>

      {state === 'loading' && <p role="status">Cargando las lecciones…</p>}
      {state === 'error' && (
        <div role="alert">
          <p>No se pudieron cargar las lecciones.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setState('loading')
              setAttempt((a) => a + 1)
            }}
          >
            Reintentar
          </button>
        </div>
      )}
      {state === 'ready' && <StopDetail key={stop.lesson} position={index} />}

      <div className={styles.nav}>
        <button
          type="button"
          className="btn"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          ← Parada anterior
        </button>
        <button
          type="button"
          className="btn"
          disabled={index === TIMELINE_STOPS.length - 1}
          onClick={() => setIndex(index + 1)}
        >
          Parada siguiente →
        </button>
      </div>
    </div>
  )
}

function StopDetail({ position }: { position: number }) {
  const stop = TIMELINE_STOPS[position]!
  const view = useMemo(() => stopView(stop, loadedLesson), [stop])
  const lesson = loadedLesson(stop.lesson)
  const outline = getOutline(stop.lesson)
  const compare = stop.compareTo !== undefined ? getOutline(stop.compareTo) : undefined
  const [selected, setSelected] = useState<string | null>('index.html')
  const doc = useMemo(() => previewDocument(view.full, 'dev'), [view])
  const entry = selected ? view.vfs[selected] : undefined
  const statuses = useMemo(() => {
    const s: Record<string, 'new' | 'modified'> = {}
    for (const p of view.changes?.added ?? []) s[p] = 'new'
    for (const p of view.changes?.modified ?? []) s[p] = 'modified'
    return s
  }, [view])

  return (
    <section className={styles.detail} aria-labelledby="parada-titulo">
      <header className={styles.detailHeader}>
        <h2 id="parada-titulo">{stop.headline}</h2>
        <p className={styles.detailLesson}>
          Al terminar la lección {stop.lesson}. {outline?.title}
        </p>
        <p>{lesson?.objective}</p>
        <p className={styles.stats}>
          {view.files} archivos de código y configuración
          {view.hasDist ? ' · con dist/ generada' : ''} ·{' '}
          <Link to={`/leccion/${stop.lesson}`}>Ir a la lección {stop.lesson}</Link>
        </p>
      </header>

      {view.changes && compare && (
        <div className={styles.changes}>
          <h3>
            Cambios desde la lección {compare.id} ({compare.title})
          </h3>
          {view.changes.added.length +
            view.changes.modified.length +
            view.changes.removed.length ===
          0 ? (
            <p>Ningún archivo cambia: la lección trabaja con el build o con Git.</p>
          ) : (
            <ul className={styles.changeList}>
              {view.changes.added.map((p) => (
                <li key={p} data-change="added">
                  <span aria-hidden="true">+</span> <code>{p}</code> <span>nuevo</span>
                </li>
              ))}
              {view.changes.modified.map((p) => (
                <li key={p} data-change="modified">
                  <span aria-hidden="true">~</span> <code>{p}</code> <span>modificado</span>
                </li>
              ))}
              {view.changes.removed.map((p) => (
                <li key={p} data-change="removed">
                  <span aria-hidden="true">−</span> <code>{p}</code> <span>borrado</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className={styles.columns}>
        <div className={styles.files}>
          <h3>Archivos</h3>
          <div className={styles.tree}>
            <FileTree
              vfs={view.vfs}
              statuses={statuses}
              selected={selected}
              onSelect={setSelected}
              rootLabel="mi-web"
            />
          </div>
          {selected && entry && entry.kind !== 'dir' && (
            <figure className={styles.file}>
              <figcaption>
                <code>{selected}</code>
              </figcaption>
              {entry.kind === 'text' ? (
                <pre tabIndex={0}>{entry.content}</pre>
              ) : (
                <p>
                  {entry.kind === 'binary' ? entry.description : `Imagen ${entry.format}`} ·{' '}
                  {(entrySize(entry) / 1024).toLocaleString('es-ES', { maximumFractionDigits: 1 })}{' '}
                  kB
                </p>
              )}
            </figure>
          )}
        </div>
        <div className={styles.previewBox}>
          <h3>Vista previa (npm run dev)</h3>
          {doc.html ? (
            <iframe
              title={`Vista previa al terminar la lección ${stop.lesson}`}
              className={styles.frame}
              sandbox="allow-scripts"
              srcDoc={doc.html}
            />
          ) : (
            <p>{doc.notes.join(' ')}</p>
          )}
        </div>
      </div>
    </section>
  )
}
