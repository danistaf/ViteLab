import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import type { SimEvent } from '../engine/types'
import styles from './SimulatorView.module.css'

export type SimMode = 'dev' | 'build' | 'preview'

interface SimulatorViewProps {
  mode: SimMode
  events: SimEvent[]
  /** Cambia para relanzar la animación */
  runId?: number
}

const STAGES: Record<SimMode, [string, string, string]> = {
  dev: ['src/', 'Vite (dev)', 'Navegador'],
  build: ['src/', 'Vite (build)', 'dist/'],
  preview: ['dist/', 'Servidor local', 'Navegador'],
}

const MODE_TITLE: Record<SimMode, string> = {
  dev: 'Desarrollo: Vite sirve cada módulo cuando el navegador lo pide',
  build: 'Build: Vite procesa src/ y escribe el resultado en dist/',
  preview: 'Preview: un servidor local entrega dist/ tal cual',
}

function describe(e: SimEvent): string {
  switch (e.type) {
    case 'request':
      return `El navegador pide ${e.path}`
    case 'hmr':
      return e.update === 'css'
        ? `${e.path} cambia: CSS actualizado sin recargar`
        : e.update === 'js'
          ? `${e.path} cambia: módulo sustituido sin recargar`
          : `${e.path} cambia: recarga completa`
    case 'transform':
      return `Procesa ${e.path}`
    case 'emit':
      return `Escribe ${e.path} (${(e.bytes / 1000).toFixed(2)} kB)`
    case 'serve':
      return `Entrega ${e.path}`
  }
}

/** Motor visual del simulador: animación paso a paso de dev, build o preview. */
export function SimulatorView({ mode, events, runId = 0 }: SimulatorViewProps) {
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(reduced ? events.length : 0)
  const [lastRun, setLastRun] = useState(runId)
  if (lastRun !== runId) {
    setLastRun(runId)
    setShown(reduced ? events.length : 0)
  }

  useEffect(() => {
    if (reduced || shown >= events.length) return
    const t = setTimeout(() => setShown((s) => s + 1), 450)
    return () => clearTimeout(t)
  }, [shown, events.length, reduced])

  const [from, via, to] = STAGES[mode]
  const current = events[Math.min(shown, events.length) - 1]

  return (
    <figure className={styles.sim} aria-label={MODE_TITLE[mode]}>
      <figcaption className={styles.caption}>{MODE_TITLE[mode]}</figcaption>
      <svg
        viewBox="0 0 360 90"
        className={styles.diagram}
        role="img"
        aria-label={`${from} → ${via} → ${to}`}
      >
        <defs>
          <marker
            id="sim-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M0 0L10 5L0 10z" fill="currentColor" />
          </marker>
        </defs>
        {[from, via, to].map((label, i) => (
          <g key={label} transform={`translate(${10 + i * 125} 20)`}>
            <rect width="100" height="44" rx="10" className={i === 1 ? styles.vite : styles.node} />
            <text x="50" y="27" textAnchor="middle" className={styles.label}>
              {label}
            </text>
          </g>
        ))}
        <line
          x1="112"
          y1="42"
          x2="133"
          y2="42"
          className={styles.arrow}
          markerEnd="url(#sim-arrow)"
        />
        <line
          x1="237"
          y1="42"
          x2="258"
          y2="42"
          className={styles.arrow}
          markerEnd="url(#sim-arrow)"
        />
        {current && !reduced && (
          <motion.circle
            key={`${runId}-${shown}`}
            r="6"
            cy="42"
            className={styles.packet}
            initial={{ cx: 60 }}
            animate={{ cx: 310 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
          />
        )}
      </svg>
      <ol className={styles.events} aria-live="polite">
        {events.slice(0, shown).map((e, i) => (
          <li key={i} data-type={e.type}>
            {describe(e)}
          </li>
        ))}
      </ol>
      {events.length > 0 && shown >= events.length && !reduced && (
        <button type="button" className="btn" onClick={() => setShown(0)}>
          ↻ Repetir animación
        </button>
      )}
    </figure>
  )
}
