import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { NARROW_QUERY, useMediaQuery } from '../app/hooks/useMediaQuery'
import { Panel } from './Panel'
import styles from './PanelGrid.module.css'

export type PanelId = 'explanation' | 'project' | 'terminal' | 'preview'

export interface PanelDef {
  id: PanelId
  title: string
  simulated?: boolean
  content: ReactNode
}

interface PanelGridProps {
  panels: PanelDef[]
}

/**
 * Cuatro paneles en rejilla. Por debajo de 900 px pasan a pestañas
 * (patrón ARIA tabs: flechas para moverse, Inicio/Fin para los extremos).
 */
export function PanelGrid({ panels }: PanelGridProps) {
  const narrow = useMediaQuery(NARROW_QUERY)
  const [active, setActive] = useState<PanelId>(panels[0]?.id ?? 'explanation')
  const baseId = useId()
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  if (!narrow) {
    return (
      <div className={styles.grid} data-testid="panel-grid">
        {panels.map((p) => (
          <div key={p.id} className={styles[p.id]}>
            <Panel title={p.title} simulated={p.simulated}>
              {p.content}
            </Panel>
          </div>
        ))}
      </div>
    )
  }

  const focusTab = (index: number) => {
    const panel = panels[(index + panels.length) % panels.length]
    if (!panel) return
    setActive(panel.id)
    tabRefs.current[panel.id]?.focus()
  }

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    if (e.key === 'ArrowRight') focusTab(index + 1)
    else if (e.key === 'ArrowLeft') focusTab(index - 1)
    else if (e.key === 'Home') focusTab(0)
    else if (e.key === 'End') focusTab(panels.length - 1)
    else return
    e.preventDefault()
  }

  return (
    <div className={styles.tabs} data-testid="panel-tabs">
      <div role="tablist" aria-label="Paneles de la lección" className={styles.tablist}>
        {panels.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => {
              tabRefs.current[p.id] = el
            }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${p.id}`}
            aria-selected={active === p.id}
            aria-controls={`${baseId}-panel-${p.id}`}
            tabIndex={active === p.id ? 0 : -1}
            className={styles.tab}
            onClick={() => setActive(p.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {p.title}
          </button>
        ))}
      </div>
      {panels.map((p) => (
        <div
          key={p.id}
          role="tabpanel"
          id={`${baseId}-panel-${p.id}`}
          aria-labelledby={`${baseId}-tab-${p.id}`}
          hidden={active !== p.id}
          className={styles.tabpanel}
        >
          <Panel title={p.title} simulated={p.simulated} hideHeader>
            {p.content}
          </Panel>
        </div>
      ))}
    </div>
  )
}
