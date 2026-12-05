import { useEffect, useState } from 'react'
import styles from './Visuals.module.css'

const COLORS = ['#7c3aed', '#e8590c', '#1f7a4d', '#1c64f2']

/**
 * Experimento: escribe algo en las dos páginas y cambia el color en style.css.
 * Con recarga completa se pierde lo escrito; con HMR el estilo cambia y lo escrito sigue ahí.
 */
export function HmrVsReload() {
  const [color, setColor] = useState(0)
  const [reloadText, setReloadText] = useState('')
  const [hmrText, setHmrText] = useState('')
  const [reloading, setReloading] = useState(false)
  const [reloadColor, setReloadColor] = useState(0)
  const [changes, setChanges] = useState(0)

  useEffect(() => {
    if (!reloading) return
    const t = setTimeout(() => {
      setReloadText('')
      setReloadColor(color)
      setReloading(false)
    }, 900)
    return () => clearTimeout(t)
  }, [reloading, color])

  const change = () => {
    setColor((c) => (c + 1) % COLORS.length)
    setReloading(true)
    setChanges((n) => n + 1)
  }

  return (
    <div className={styles.visual}>
      <div className={styles.race}>
        <MiniPage
          title="Recarga completa"
          color={COLORS[reloadColor]!}
          text={reloadText}
          onText={setReloadText}
          busy={reloading}
          busyText="Recargando la página…"
        />
        <MiniPage title="Vite con HMR" color={COLORS[color]!} text={hmrText} onText={setHmrText} />
      </div>
      <div className={styles.controls}>
        <button type="button" className="btn btn-primary" onClick={change} disabled={reloading}>
          🎨 Cambiar el color en style.css
        </button>
        {changes > 0 && !reloading && (
          <span role="status" className={styles.legend}>
            {reloadText === '' && hmrText !== ''
              ? 'La recarga borró lo escrito; con HMR sigue ahí.'
              : 'Escribe algo en los dos campos y vuelve a cambiar el color.'}
          </span>
        )}
      </div>
    </div>
  )
}

function MiniPage({
  title,
  color,
  text,
  onText,
  busy,
  busyText,
}: {
  title: string
  color: string
  text: string
  onText: (t: string) => void
  busy?: boolean
  busyText?: string
}) {
  return (
    <div className={styles.lane}>
      <h4 className={styles.laneTitle}>{title}</h4>
      <div className={styles.page} data-busy={busy}>
        {busy ? (
          <p className={styles.status}>⟳ {busyText}</p>
        ) : (
          <>
            <button
              type="button"
              className={styles.pageButton}
              style={{ background: color }}
              tabIndex={-1}
            >
              Botón de la web
            </button>
            <label className={styles.pageLabel}>
              Tu nombre
              <input
                value={text}
                onChange={(e) => onText(e.target.value)}
                className={styles.pageInput}
              />
            </label>
          </>
        )}
      </div>
    </div>
  )
}
