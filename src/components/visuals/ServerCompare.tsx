import { useMemo } from 'react'
import { DEV_PORT, PREVIEW_PORT } from '../../content/realOutputs'
import { previewRequests } from '../../engine/simulator/simulator'
import { configBase } from '../../engine/terminal/terminal'
import { useProjectStore } from '../../store/project'
import { devNetworkRows, distStatus } from './models'
import styles from './Visuals.module.css'

const STATUS = {
  missing: 'No hay dist/: preview no tiene nada que servir. Ejecuta npm run build.',
  stale: 'dist/ es de un build anterior: preview mostrará la versión vieja. Vuelve a hacer build.',
  current: 'dist/ está al día con el código: preview muestra lo mismo que publicarías.',
} as const

/** dev frente a preview con el proyecto de la lección: qué sirve cada servidor. */
export function ServerCompare() {
  const vfs = useProjectStore((s) => s.vfs)
  const dev = useMemo(() => devNetworkRows(vfs).filter((r) => r.status === 200), [vfs])
  const preview = useMemo(() => previewRequests(vfs, configBase(vfs)), [vfs])
  const status = useMemo(() => distStatus(vfs), [vfs])

  return (
    <div className={styles.visual}>
      <div className={styles.race}>
        <section className={styles.lane} aria-label="Servidor de desarrollo">
          <h4 className={styles.laneTitle}>npm run dev · localhost:{DEV_PORT}</h4>
          <p className={styles.caption}>Sirve el código fuente, módulo a módulo, con HMR.</p>
          <ul className={styles.served}>
            {dev.map((r) => (
              <li key={r.name}>
                <code>{r.name}</code>
              </li>
            ))}
          </ul>
        </section>
        <section className={styles.lane} aria-label="Servidor de preview">
          <h4 className={styles.laneTitle}>npm run preview · localhost:{PREVIEW_PORT}</h4>
          <p className={styles.caption}>Sirve dist/: archivos con hash y minificados, sin HMR.</p>
          <ul className={styles.served}>
            {preview.length === 0 ? (
              <li className={styles.chipNote}>(nada: falta dist/)</li>
            ) : (
              preview.map((e) => (
                <li key={e.path}>
                  <code>{e.path}</code>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
      <div className={styles.verdict} data-ok={status === 'current'} role="status">
        <span aria-hidden="true">{status === 'current' ? '✅' : '⚠️'}</span>
        <p className={styles.caption}>{STATUS[status]}</p>
      </div>
    </div>
  )
}
