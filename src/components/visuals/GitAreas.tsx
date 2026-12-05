import { motion, useReducedMotion } from 'motion/react'
import { useMemo } from 'react'
import { gitStatus, isIgnored, readGitState } from '../../engine/terminal/git'
import { listDir } from '../../engine/vfs/vfs'
import { useProjectStore } from '../../store/project'
import styles from './Visuals.module.css'

/**
 * Las tres zonas de git con el proyecto real de la lección: carpeta de trabajo,
 * preparación (git add) y repositorio (git commit), más lo que .gitignore deja fuera.
 * Se actualiza con cada comando de la terminal.
 */
export function GitAreas() {
  const vfs = useProjectStore((s) => s.vfs)
  const reduce = useReducedMotion()
  const state = useMemo(() => readGitState(vfs), [vfs])
  const status = useMemo(() => (state ? gitStatus(vfs, state) : null), [vfs, state])
  const ignored = useMemo(
    () =>
      listDir(vfs, '')
        .filter((e) => isIgnored(vfs, e.path))
        .map((e) => `${e.name}/`),
    [vfs],
  )

  if (!state || !status) {
    return (
      <div className={styles.verdict} data-ok="false" role="status">
        <span aria-hidden="true">📁</span>
        <p className={styles.caption}>
          Esta carpeta todavía no es un repositorio. Escribe <code>git init</code> en la terminal y
          mira cómo aparecen las zonas.
        </p>
      </div>
    )
  }

  const log: string[] = []
  for (let id = state.heads[state.branch] ?? null; id;) {
    const c = state.commits.find((x) => x.id === id)
    if (!c) break
    log.push(`${c.id} ${c.message}`)
    id = c.parent
  }
  const work = [
    ...status.untracked.map((p) => `${p} (nuevo)`),
    ...status.unstaged.map((s) => `${s.path} (${s.kind === 'deleted' ? 'borrado' : 'modificado'})`),
  ]
  const staged = status.staged.map((s) => s.path)

  return (
    <div className={styles.visual}>
      <p className={styles.caption}>
        Rama actual: <strong>{state.branch}</strong>
      </p>
      <div className={styles.race}>
        <Zone
          reduce={reduce}
          title="Carpeta de trabajo"
          hint="Cambios sin preparar"
          items={work}
          empty="Sin cambios"
        />
        <Zone
          reduce={reduce}
          title="Preparación"
          hint="git add los trae aquí"
          items={staged}
          empty="Nada preparado"
        />
        <Zone
          reduce={reduce}
          title="Repositorio"
          hint="git commit guarda una foto"
          items={log}
          empty="Aún no hay commits"
        />
      </div>
      <p className={styles.legend}>
        Ignorados por .gitignore: {ignored.length ? ignored.join(', ') : 'nada'}
      </p>
    </div>
  )
}

function Zone({
  title,
  hint,
  items,
  empty,
  reduce,
}: {
  title: string
  hint: string
  items: string[]
  empty: string
  reduce: boolean | null
}) {
  return (
    <section className={styles.lane} aria-label={title}>
      <h4 className={styles.laneTitle}>
        {title} <span className={styles.chipNote}>({items.length})</span>
      </h4>
      <p className={styles.chipNote}>{hint}</p>
      <ul className={styles.served}>
        {items.length === 0 ? (
          <li className={styles.chipNote}>{empty}</li>
        ) : (
          items.slice(0, 8).map((i) => (
            <motion.li
              key={i}
              initial={reduce ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <code>{i}</code>
            </motion.li>
          ))
        )}
        {items.length > 8 && <li className={styles.chipNote}>… y {items.length - 8} más</li>}
      </ul>
    </section>
  )
}
