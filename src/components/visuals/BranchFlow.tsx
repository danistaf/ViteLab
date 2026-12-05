import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import styles from './Visuals.module.css'

interface Commit {
  id: number
  branch: 'main' | 'feature'
  label: string
}

/**
 * Modelo de ramas: main es la versión publicable y feature/menu sirve para trabajar
 * sin romperla. El alumno hace commits, cambia de rama, fusiona y sube a GitHub.
 */
export function BranchFlow() {
  const reduce = useReducedMotion()
  const [commits, setCommits] = useState<Commit[]>([
    { id: 1, branch: 'main', label: 'proyecto inicial' },
  ])
  const [current, setCurrent] = useState<'main' | 'feature'>('main')
  const [featureExists, setFeatureExists] = useState(false)
  const [merged, setMerged] = useState(0)
  const [pushed, setPushed] = useState(0)
  const [message, setMessage] = useState('Estás en main. Crea una rama para trabajar en el menú.')

  const mainCommits = commits.filter((c) => c.branch === 'main' || c.id <= merged)
  const lastMain = Math.max(...mainCommits.map((c) => c.id))

  const commit = () => {
    const id = commits.length + 1
    setCommits([
      ...commits,
      {
        id,
        branch: current,
        label: current === 'feature' ? `menú, parte ${id - 1}` : `cambio ${id}`,
      },
    ])
    setMessage(
      current === 'feature' ? 'Commit en feature/menu: main no cambia.' : 'Commit directo en main.',
    )
  }

  const merge = () => {
    setMerged(commits.length)
    setCurrent('main')
    setMessage('Fusionado: main ya incluye el trabajo de feature/menu.')
  }

  const x = (id: number) => 30 + (id - 1) * 70

  return (
    <div className={styles.visual}>
      <svg
        viewBox={`0 0 ${Math.max(420, x(commits.length) + 60)} 130`}
        className={styles.branchSvg}
        role="img"
        aria-label={`Historial: ${commits.length} commits, rama actual ${current === 'main' ? 'main' : 'feature/menu'}`}
      >
        <text x="4" y="38" className={styles.svgLabel}>
          main
        </text>
        <line x1="30" y1="50" x2={x(lastMain) + 10} y2="50" className={styles.svgLine} />
        {featureExists && (
          <text x="4" y="112" className={styles.svgLabel}>
            feature/menu
          </text>
        )}
        {commits.map((c) => {
          const y = c.branch === 'main' ? 50 : 95
          return (
            <motion.g
              key={c.id}
              initial={reduce ? false : { opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              {c.branch === 'feature' && (
                <line
                  x1={x(c.id - 1)}
                  y1={c.id === 2 || commits[c.id - 2]?.branch === 'main' ? 50 : 95}
                  x2={x(c.id)}
                  y2={95}
                  className={styles.svgLine}
                />
              )}
              <circle
                cx={x(c.id)}
                cy={y}
                r="11"
                className={c.branch === 'main' ? styles.svgMain : styles.svgFeature}
              />
              {c.id <= pushed && (
                <text x={x(c.id) - 5} y={y - 16} className={styles.svgLabel}>
                  ☁
                </text>
              )}
            </motion.g>
          )
        })}
        {merged > 0 && (
          <line
            x1={x(merged)}
            y1="95"
            x2={x(merged) + 10}
            y2="50"
            className={styles.svgLine}
            strokeDasharray="4 3"
          />
        )}
      </svg>
      <div className={styles.controls}>
        <button
          type="button"
          className="btn"
          disabled={featureExists}
          onClick={() => {
            setFeatureExists(true)
            setCurrent('feature')
            setMessage('git switch -c feature/menu: nueva rama, misma foto de partida.')
          }}
        >
          git switch -c feature/menu
        </button>
        <button type="button" className="btn" onClick={commit}>
          git commit ({current === 'main' ? 'main' : 'feature/menu'})
        </button>
        <button
          type="button"
          className="btn"
          disabled={
            !featureExists ||
            merged === commits.length ||
            !commits.some((c) => c.branch === 'feature' && c.id > merged)
          }
          onClick={merge}
        >
          git switch main + git merge
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setPushed(lastMain)
            setMessage('git push: GitHub tiene ya los commits de main (☁).')
          }}
        >
          git push
        </button>
      </div>
      <p className={styles.legend} role="status">
        {message}
      </p>
    </div>
  )
}
