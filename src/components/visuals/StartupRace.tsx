import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import styles from './Visuals.module.css'

const MODULES = 16
/** Módulos que usa la página de ejemplo (índices dentro de la cuadrícula) */
const USED = [0, 3, 6, 9]

type Phase = 'idle' | 'running' | 'done'

/**
 * Carrera de arranque (ilustrativa): un empaquetador procesa todos los módulos antes de
 * servir la página; Vite la sirve enseguida y entrega solo los módulos que el navegador pide.
 */
export function StartupRace() {
  const reduced = useReducedMotion()
  const [started, setStarted] = useState(false)
  const [tick, setTick] = useState(0)

  // Un "tic" por módulo procesado por el empaquetador; Vite termina en cuanto sirve los usados
  const total = MODULES + 2
  const phase: Phase = !started ? 'idle' : tick >= total ? 'done' : 'running'
  useEffect(() => {
    if (phase !== 'running') return
    const t = setTimeout(() => setTick((n) => n + 1), 220)
    return () => clearTimeout(t)
  }, [phase, tick])

  const start = () => {
    setTick(reduced ? total : 0)
    setStarted(true)
  }

  const bundled = Math.min(tick, MODULES)
  const bundlerReady = tick >= MODULES + 1
  const viteServed = Math.max(0, Math.min(tick - 1, USED.length))
  const viteReady = tick >= USED.length + 2

  return (
    <div className={styles.visual}>
      <div className={styles.race}>
        <Lane
          title="Empaquetar todo antes de servir"
          status={
            bundlerReady
              ? 'Página lista'
              : phase === 'idle'
                ? 'Parado'
                : `Empaquetando… ${bundled}/${MODULES}`
          }
          ready={bundlerReady}
          cells={Array.from({ length: MODULES }, (_, i) => (i < bundled ? 'done' : 'todo'))}
        />
        <Lane
          title="Vite: servir módulos bajo demanda"
          status={
            viteReady
              ? 'Página lista'
              : phase === 'idle'
                ? 'Parado'
                : tick === 0
                  ? 'Servidor listo'
                  : `El navegador pide módulos… ${viteServed}/${USED.length}`
          }
          ready={viteReady}
          cells={Array.from({ length: MODULES }, (_, i) => {
            const order = USED.indexOf(i)
            if (order === -1) return 'unused'
            return order < viteServed ? 'done' : 'todo'
          })}
        />
      </div>
      <div className={styles.controls}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={start}
          disabled={phase === 'running'}
        >
          {phase === 'idle' ? '▶ Empezar la carrera' : '↻ Repetir'}
        </button>
        <span className={styles.legend}>
          <span className={styles.swatch} data-state="done" /> procesado
          <span className={styles.swatch} data-state="unused" /> la página no lo usa
        </span>
      </div>
      <p className={styles.disclaimer}>Animación ilustrativa: no son tiempos medidos.</p>
    </div>
  )
}

function Lane({
  title,
  status,
  ready,
  cells,
}: {
  title: string
  status: string
  ready: boolean
  cells: ('done' | 'todo' | 'unused')[]
}) {
  return (
    <div className={styles.lane} data-ready={ready}>
      <h4 className={styles.laneTitle}>{title}</h4>
      <div className={styles.grid} aria-hidden="true">
        {cells.map((state, i) => (
          <motion.span
            key={i}
            className={styles.cell}
            data-state={state}
            animate={{ scale: state === 'done' ? [1.25, 1] : 1 }}
            transition={{ duration: 0.2 }}
          />
        ))}
      </div>
      <p className={styles.status} role="status">
        {ready ? '✓ ' : ''}
        {status}
      </p>
    </div>
  )
}
