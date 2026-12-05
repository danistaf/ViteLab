import { motion, useReducedMotion } from 'motion/react'
import { useMemo, useState } from 'react'
import { useProjectStore } from '../../store/project'
import { devNetworkRows } from './models'
import styles from './Visuals.module.css'

/**
 * Pestaña Network simulada (DevTools) con las peticiones del proyecto de la lección.
 * Se ve que en dev cada módulo llega por separado, con su nombre de src/.
 */
export function NetworkPanel() {
  const vfs = useProjectStore((s) => s.vfs)
  const reduce = useReducedMotion()
  const [load, setLoad] = useState(0)
  const rows = useMemo(() => devNetworkRows(vfs), [vfs])

  if (rows.length === 0) {
    return <p className={styles.caption}>Todavía no hay index.html en el proyecto.</p>
  }
  const failed = rows.filter((r) => r.status === 404).length

  return (
    <div className={styles.visual}>
      <div className={styles.devtools}>
        <div className={styles.devtoolsBar}>
          <span>DevTools · Network</span>
          <button type="button" className="btn" onClick={() => setLoad((n) => n + 1)}>
            ⟳ Recargar
          </button>
        </div>
        <table className={styles.network}>
          <caption className="visually-hidden">Peticiones al servidor de desarrollo</caption>
          <thead>
            <tr>
              <th scope="col">Nombre</th>
              <th scope="col">Estado</th>
              <th scope="col">Tipo</th>
              <th scope="col">Tamaño</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <motion.tr
                key={`${load}-${r.name}`}
                data-status={r.status}
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: reduce ? 0 : i * 0.18 }}
              >
                <td>{r.name}</td>
                <td>{r.status}</td>
                <td>{r.type}</td>
                <td>{r.bytes === null ? '—' : `${(r.bytes / 1000).toFixed(1)} kB`}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        <p className={styles.devtoolsFoot}>
          {rows.length} peticiones{failed > 0 ? ` · ${failed} con error 404` : ''}
        </p>
      </div>
      <p className={styles.disclaimer}>
        Simulado con tu proyecto. Los tamaños son los de los archivos de origen; en dev, Vite
        entrega el CSS convertido en un módulo de JavaScript.
      </p>
    </div>
  )
}
