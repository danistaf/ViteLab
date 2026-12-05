import { useEffect, useMemo, useRef, useState } from 'react'
import { CSS_MESSAGE, previewCss, previewDocument } from '../engine/preview/previewDocument'
import { useProjectStore } from '../store/project'
import styles from './PreviewFrame.module.css'

const HMR_TEXT = {
  css: 'HMR: CSS actualizado sin recargar',
  js: 'HMR: módulo actualizado sin recargar',
  'full-reload': 'Recarga completa de la página',
  none: '',
} as const

/**
 * Vista previa simulada del navegador: el proyecto virtual en un iframe con sandbox.
 * Sin servidor en marcha no muestra nada, como un navegador real.
 * Un cambio de CSS con el servidor de desarrollo se aplica sin recargar (HMR);
 * cualquier otro cambio recarga la página y se pierde lo escrito en ella.
 */
export function PreviewFrame() {
  const vfs = useProjectStore((s) => s.vfs)
  const server = useProjectStore((s) => s.session.server)
  const hmr = useProjectStore((s) => s.hmr)
  const frame = useRef<HTMLIFrameElement>(null)

  // El documento solo se regenera (recarga) si el cambio no fue un HMR de CSS
  const [docVfs, setDocVfs] = useState(vfs)
  const [seen, setSeen] = useState({ vfs, hmrId: hmr?.id, server })
  if (seen.vfs !== vfs || seen.server !== server) {
    const cssOnly =
      seen.server === server &&
      server?.kind === 'dev' &&
      hmr !== null &&
      hmr.id !== seen.hmrId &&
      hmr.update === 'css'
    setSeen({ vfs, hmrId: hmr?.id, server })
    if (!cssOnly) setDocVfs(vfs)
  }

  const mode = server?.kind === 'preview' ? 'preview' : 'dev'
  const doc = useMemo(() => (server ? previewDocument(docVfs, mode) : null), [docVfs, server, mode])
  const css = useMemo(() => (server ? previewCss(vfs, mode) : ''), [vfs, server, mode])

  useEffect(() => {
    frame.current?.contentWindow?.postMessage({ type: CSS_MESSAGE, css }, '*')
  }, [css])

  return (
    <div className={styles.preview}>
      <div className={styles.urlbar}>
        <span aria-hidden="true">🌐</span>
        <span className={styles.url}>
          {server ? `http://localhost:${server.port}/` : 'sin servidor'}
        </span>
        {server && (
          <span className={styles.mode}>
            {server.kind === 'dev' ? 'desarrollo' : 'preview (dist/)'}
          </span>
        )}
      </div>
      {!server || !doc ? (
        <div className={styles.empty}>
          <p>No hay ningún servidor en marcha.</p>
          <p>
            Ejecuta <code>npm run dev</code> (o <code>npm run preview</code> tras un build) en la
            terminal.
          </p>
        </div>
      ) : (
        <>
          {hmr && hmr.update !== 'none' && server.kind === 'dev' && (
            <p key={hmr.id} className={styles.hmr} data-update={hmr.update} role="status">
              {HMR_TEXT[hmr.update]} · {hmr.path}
            </p>
          )}
          <iframe
            ref={frame}
            title="Vista previa del proyecto"
            className={styles.frame}
            sandbox="allow-scripts allow-forms"
            srcDoc={doc.html}
          />
          {doc.notes.map((n) => (
            <p key={n} className={styles.note}>
              ⚠ {n}
            </p>
          ))}
        </>
      )}
    </div>
  )
}
