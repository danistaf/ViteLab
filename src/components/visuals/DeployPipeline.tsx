import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { PAGES_USER } from './models'
import styles from './Visuals.module.css'

const STAGES = [
  {
    title: 'git push a main',
    text: 'Subes tus commits (src/, index.html, vite.config.js…). dist/ no se sube.',
  },
  { title: 'Checkout', text: 'GitHub Actions descarga tu repositorio en una máquina limpia.' },
  { title: 'Set up Node', text: 'Instala Node.js en esa máquina.' },
  { title: 'npm ci', text: 'Instala las dependencias exactas de package-lock.json.' },
  { title: 'npm run build', text: 'Vite genera dist/ con la base /mi-web/.' },
  { title: 'Upload artifact', text: 'Empaqueta la carpeta ./dist para Pages.' },
  {
    title: 'Deploy to GitHub Pages',
    text: `La web queda publicada en https://${PAGES_USER}.github.io/mi-web/`,
  },
]

/** Demo estrella de la lección 14: el flujo completo de src/ a GitHub Pages. */
export function DeployPipeline() {
  const reduce = useReducedMotion()
  const [stage, setStage] = useState(reduce ? STAGES.length : -1)

  useEffect(() => {
    if (reduce || stage < 0 || stage >= STAGES.length) return
    const t = setTimeout(() => setStage((s) => s + 1), 900)
    return () => clearTimeout(t)
  }, [stage, reduce])

  return (
    <div className={styles.visual}>
      <ol className={styles.pipeline} aria-label="Flujo de despliegue">
        {STAGES.map((s, i) => {
          const state = i < stage ? 'done' : i === stage ? 'running' : 'waiting'
          return (
            <motion.li
              key={s.title}
              data-state={state}
              animate={{ opacity: state === 'waiting' ? 0.45 : 1 }}
            >
              <span aria-hidden="true">
                {state === 'done' ? '✓' : state === 'running' ? '⏳' : '○'}
              </span>
              <div>
                <strong>{s.title}</strong>
                <p className={styles.chipNote}>{s.text}</p>
              </div>
            </motion.li>
          )
        })}
      </ol>
      <div className={styles.controls}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setStage(reduce ? STAGES.length : 0)}
        >
          ▶ {stage < 0 ? 'Hacer push' : 'Repetir'}
        </button>
        <span className={styles.legend} role="status">
          {stage >= STAGES.length
            ? '🌐 Publicada'
            : stage >= 0
              ? `Paso ${stage + 1} de ${STAGES.length}`
              : 'Pulsa para lanzar el despliegue'}
        </span>
      </div>
    </div>
  )
}
