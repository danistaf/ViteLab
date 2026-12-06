/**
 * Visuales del proyecto final (fase 15). Leen el proyecto del alumno: cambian en cuanto
 * cambia un archivo o se ejecuta un comando de git.
 */
import { useMemo } from 'react'
import { proChecklist } from '../../engine/checklist/checklist'
import { useProjectStore } from '../../store/project'
import { buildAudit, publishFlow } from './finalModels'
import { PAGES_USER } from './models'
import styles from './Visuals.module.css'

const kb = (bytes: number) => `${(bytes / 1000).toFixed(2).replace('.', ',')} kB`
const short = (p: string) => p.split('/').pop()

const KIND_TEXT = {
  html: 'HTML',
  css: 'CSS',
  js: 'JS',
  image: 'Imagen',
  public: 'public/',
} as const

/** Lección 56: qué ha hecho el build con cada archivo y cuánto descarga cada página */
export function BuildAudit() {
  const vfs = useProjectStore((s) => s.vfs)
  const audit = useMemo(() => buildAudit(vfs), [vfs])
  if (!audit.ok) return <p className={styles.caption}>El build falla: {audit.error}</p>
  const saved = audit.css.source > 0 ? Math.round((1 - audit.css.dist / audit.css.source) * 100) : 0
  return (
    <div className={styles.visual}>
      <table className={styles.urlTable}>
        <caption className={styles.caption}>dist/ tras npm run build con tu proyecto</caption>
        <thead>
          <tr>
            <th scope="col">Archivo</th>
            <th scope="col">Tipo</th>
            <th scope="col">Peso</th>
            <th scope="col">Qué ha hecho el build</th>
          </tr>
        </thead>
        <tbody>
          {audit.rows.map((r) => (
            <tr key={r.file}>
              <th scope="row">
                <code>{r.file.replace(/^dist\//, '')}</code>
              </th>
              <td>{KIND_TEXT[r.kind]}</td>
              <td>
                {kb(r.bytes)}
                {r.gzipBytes !== undefined && (
                  <span className={styles.caption}> · gzip {kb(r.gzipBytes)}</span>
                )}
              </td>
              <td>{r.what}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className={styles.imageRows} aria-label="Lo que descarga cada página">
        {audit.pages.map((p, i) => (
          <li key={p.page}>
            <p>
              <code>{p.page}</code>: {p.files.length} archivos, {kb(p.bytes)}
              {i > 0 && (
                <>
                  {' '}
                  · viniendo de <code>{audit.pages[0]!.page}</code>, solo{' '}
                  {p.newFiles.map(short).join(', ')} ({kb(p.newBytes)}); el resto ya está en la
                  caché
                </>
              )}
            </p>
          </li>
        ))}
      </ul>
      <p className={styles.caption}>
        style.css pesa {kb(audit.css.source)}; minificado, {kb(audit.css.dist)}
        {saved > 0 ? ` (un ${saved} % menos)` : ''}. Todas las páginas lo comparten: se descarga una
        vez.
      </p>
      <p className={styles.disclaimer}>
        Simulado con tu proyecto y comprobado con builds reales de Vite 8.4.1. Los pesos por página
        no cuentan las imágenes que añade el JS (la portada) ni el favicon.
      </p>
    </div>
  )
}

/** Lección 57: tu carpeta, tu repositorio local y lo que hay publicado en GitHub */
export function PublishFlow() {
  const vfs = useProjectStore((s) => s.vfs)
  const repo = useProjectStore((s) => s.session.projectName) ?? 'mi-web'
  const flow = useMemo(() => publishFlow(vfs), [vfs])
  if (!flow.hasRepo) {
    return <p className={styles.caption}>Este proyecto todavía no es un repositorio git.</p>
  }
  const site = `https://${PAGES_USER}.github.io/${repo}/`
  const missing = flow.published
    ? flow.localPages.filter((p) => !flow.published!.pages.includes(p))
    : flow.localPages
  const upToDate = flow.pending.length === 0 && flow.unpushed.length === 0
  return (
    <div className={styles.visual}>
      <div className={styles.dupGrid}>
        <section
          className={styles.lane}
          data-ready={flow.pending.length === 0}
          aria-label="Tu carpeta"
        >
          <p className={styles.laneTitle}>1 · Tu carpeta</p>
          <p className={styles.caption}>
            {flow.pending.length === 0
              ? 'Sin cambios: todo está en un commit.'
              : `${flow.pending.length} archivos con cambios sin commit: ${flow.pending.slice(0, 6).join(', ')}${flow.pending.length > 6 ? '…' : ''}`}
          </p>
        </section>
        <section
          className={styles.lane}
          data-ready={flow.unpushed.length === 0}
          aria-label="Tu repositorio local"
        >
          <p className={styles.laneTitle}>2 · Repositorio local ({flow.branch})</p>
          <p className={styles.caption}>
            {flow.unpushed.length === 0
              ? 'Nada que subir.'
              : `Sin subir: ${flow.unpushed.map((c) => `${c.id} ${c.message}`).join(' · ')}`}
          </p>
        </section>
        <section className={styles.lane} data-ready={upToDate} aria-label="GitHub y GitHub Pages">
          <p className={styles.laneTitle}>3 · GitHub (origin/main) y Pages</p>
          {flow.published ? (
            <>
              <p className={styles.caption}>
                Último commit subido: <code>{flow.published.id}</code> {flow.published.message}
              </p>
              <p className={styles.caption}>
                {flow.published.workflow
                  ? `El workflow construye y publica en ${site}: ${flow.published.pages.join(', ') || 'ninguna página'}.`
                  : 'Ese commit no tiene el workflow de despliegue: GitHub no publica nada.'}
              </p>
            </>
          ) : (
            <p className={styles.caption}>Todavía no has subido nada a GitHub.</p>
          )}
        </section>
      </div>
      <div className={styles.verdict} data-ok={upToDate} role="status">
        <span aria-hidden="true">{upToDate ? '✅' : '⏳'}</span>
        <p className={styles.caption}>
          {upToDate
            ? `La web publicada es la de tu carpeta: ${flow.localPages.join(', ')}.`
            : missing.length > 0
              ? `La web publicada aún no tiene ${missing.join(', ')}. Guarda (git add y git commit) y sube (git push).`
              : 'Lo publicado no es tu última versión. Guarda (git add y git commit) y sube (git push).'}
        </p>
      </div>
      <p className={styles.disclaimer}>
        Simulado: git push no envía nada a internet. En GitHub, cada push a main pone en marcha el
        workflow y la web se actualiza en uno o dos minutos.
      </p>
    </div>
  )
}

/** Lección 58: la lista de comprobación profesional, calculada con tu proyecto */
export function ProChecklist() {
  const vfs = useProjectStore((s) => s.vfs)
  const items = useMemo(() => proChecklist(vfs), [vfs])
  const done = items.filter((i) => i.ok).length
  return (
    <div className={styles.visual}>
      <p className={styles.caption} role="status">
        {done} de {items.length} puntos en verde
      </p>
      <ul className={styles.imageRows} aria-label="Lista de comprobación">
        {items.map((i) => (
          <li key={i.id} data-ok={i.ok}>
            <p>
              <span aria-hidden="true">{i.ok ? '✅ ' : '⛔ '}</span>
              <strong>{i.label}</strong>
              <span className="visually-hidden">{i.ok ? ' (cumplido)' : ' (pendiente)'}</span>
            </p>
            <p className={styles.caption}>{i.detail}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
