import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CSS_MESSAGE,
  NAVIGATE_MESSAGE,
  previewCss,
  previewDocument,
  serverBase,
} from '../engine/preview/previewDocument'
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
 * Los enlaces a otras páginas (servicios.html…) piden la página nueva al servidor simulado.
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
  const envMode = server?.mode
  const base = serverBase(vfs, mode, envMode)
  const home = base === './' ? '/' : base
  // Ruta pedida (con la base) e historial para el botón «atrás»; vuelve al inicio con cada servidor
  const [nav, setNav] = useState({ server, home, history: [home] })
  if (nav.server !== server || nav.home !== home) setNav({ server, home, history: [home] })
  const pathname = nav.history.at(-1) ?? home

  const doc = useMemo(
    () => (server ? previewDocument(docVfs, mode, pathname, envMode) : null),
    [docVfs, server, mode, pathname, envMode],
  )
  const page = doc?.page ?? 'index.html'
  const css = useMemo(
    () => (server ? previewCss(vfs, mode, page, envMode) : ''),
    [vfs, server, mode, page, envMode],
  )

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return
      const data = e.data as { type?: string; href?: string }
      if (data?.type !== NAVIGATE_MESSAGE || typeof data.href !== 'string') return
      const url = new URL(data.href, `http://localhost${pathname}`)
      setNav((n) => ({ ...n, history: [...n.history, url.pathname] }))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [pathname])

  useEffect(() => {
    frame.current?.contentWindow?.postMessage({ type: CSS_MESSAGE, css }, '*')
  }, [css])

  return (
    <div className={styles.preview}>
      <div className={styles.urlbar}>
        {server && nav.history.length > 1 ? (
          <button
            type="button"
            className={styles.back}
            aria-label="Volver a la página anterior"
            onClick={() => setNav((n) => ({ ...n, history: n.history.slice(0, -1) }))}
          >
            ←
          </button>
        ) : (
          <span aria-hidden="true">🌐</span>
        )}
        <span className={styles.url} aria-label="Dirección de la página">
          {server ? `http://localhost:${server.port}${pathname}` : 'sin servidor'}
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
