import { useMemo } from 'react'
import { configBase } from '../../engine/terminal/terminal'
import { readText } from '../../engine/vfs/vfs'
import { useProjectStore } from '../../store/project'
import { pagesRequests, PAGES_USER } from './models'
import styles from './Visuals.module.css'

/**
 * La web publicada en GitHub Pages (https://alumno.github.io/<repo>/), con el dist/
 * real de la lección: sin base, las rutas /assets/… apuntan fuera del repositorio y dan 404.
 */
export function PagesBase() {
  const vfs = useProjectStore((s) => s.vfs)
  const repo = useProjectStore((s) => s.session.projectName) ?? 'mi-web'
  const base = useMemo(() => configBase(vfs), [vfs])
  const rows = useMemo(() => pagesRequests(vfs, repo), [vfs, repo])
  const site = `https://${PAGES_USER}.github.io/${repo}/`

  if (readText(vfs, 'dist/index.html') === undefined) {
    return <p className={styles.caption}>Todavía no hay dist/: ejecuta npm run build.</p>
  }
  const broken = rows.filter((r) => r.status === 404).length

  return (
    <div className={styles.visual}>
      <p className={styles.caption}>
        Publicada en <code>{site}</code> · base en vite.config: <code>{base}</code>
      </p>
      <div className={styles.pagesMock} data-broken={broken > 0}>
        <div className={styles.pagesHeader}>Mi web</div>
        <p>
          {broken > 0
            ? 'Página sin estilos ni JavaScript: faltan los recursos.'
            : 'Con estilos, logo y JavaScript.'}
        </p>
      </div>
      <div className={styles.devtools}>
        <table className={styles.network}>
          <caption className="visually-hidden">Peticiones a GitHub Pages</caption>
          <thead>
            <tr>
              <th scope="col">Ruta en dist/index.html</th>
              <th scope="col">Dirección que pide el navegador</th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.ref} data-status={r.status}>
                <td>{r.ref}</td>
                <td>{r.url}</td>
                <td>{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={styles.verdict} data-ok={broken === 0} role="status">
        <span aria-hidden="true">{broken === 0 ? '✅' : '⛔'}</span>
        <p className={styles.caption}>
          {broken === 0
            ? 'Todas las rutas apuntan dentro de /' + repo + '/.'
            : `${broken} recursos dan 404: empiezan por / y el navegador los busca en ${PAGES_USER}.github.io/, fuera de /${repo}/.`}
        </p>
      </div>
      <p className={styles.disclaimer}>Simulado con tu dist/. No se publica nada.</p>
    </div>
  )
}
