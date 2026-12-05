import type { ReactNode } from 'react'
import styles from './Panel.module.css'

interface PanelProps {
  title: string
  /** Muestra la etiqueta "Simulado" (terminal y vista previa) */
  simulated?: boolean
  children: ReactNode
  /** En móvil el título lo pone la pestaña */
  hideHeader?: boolean
}

export function Panel({ title, simulated, children, hideHeader }: PanelProps) {
  return (
    <section className={styles.panel} aria-label={title}>
      {!hideHeader && (
        <header className={styles.header}>
          <h2 className={styles.title}>{title}</h2>
          {simulated && <SimulatedBadge />}
        </header>
      )}
      {hideHeader && simulated && (
        <div className={styles.floatingBadge}>
          <SimulatedBadge />
        </div>
      )}
      <div className={styles.body}>{children}</div>
    </section>
  )
}

export function SimulatedBadge() {
  return (
    <span
      className={styles.badge}
      title="No ejecuta Vite real: es una simulación con fines didácticos"
    >
      Simulado
    </span>
  )
}
