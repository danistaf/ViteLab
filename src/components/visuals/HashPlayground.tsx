import { motion, useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'
import { hashedCssName } from './models'
import styles from './Visuals.module.css'

const INITIAL = `.cabecera {
  color: #fff;
  background: #5b3cc4;
}
`

interface Build {
  n: number
  name: string
  verdict: 'first' | 'cached' | 'download'
}

const VERDICT: Record<Build['verdict'], string> = {
  first: 'Primera visita: el navegador descarga el archivo y lo guarda en caché.',
  cached: 'Mismo nombre: el navegador reutiliza su copia en caché y no descarga nada.',
  download: 'Nombre nuevo: el navegador sabe que ha cambiado y descarga la versión nueva.',
}

/**
 * Demo estrella de la lección 7: el hash del nombre sale del contenido.
 * Si el CSS no cambia, el nombre tampoco y el navegador usa su caché.
 */
export function HashPlayground() {
  const [css, setCss] = useState(INITIAL)
  const [builds, setBuilds] = useState<Build[]>([])
  const reduce = useReducedMotion()
  const id = useId()

  const build = () => {
    const name = hashedCssName(css)
    setBuilds((list) => {
      const last = list[0]
      const verdict: Build['verdict'] = !last ? 'first' : last.name === name ? 'cached' : 'download'
      return [{ n: (last?.n ?? 0) + 1, name, verdict }, ...list].slice(0, 4)
    })
  }

  return (
    <div className={styles.visual}>
      <label htmlFor={id} className={styles.caption}>
        src/css/style.css (cambia un color o déjalo igual)
      </label>
      <textarea
        id={id}
        className={styles.codeInput}
        rows={5}
        spellCheck={false}
        value={css}
        onChange={(e) => setCss(e.target.value)}
      />
      <div className={styles.controls}>
        <button type="button" className="btn btn-primary" onClick={build}>
          ▶ Hacer build
        </button>
        <span className={styles.legend}>Formato real de Vite: nombre-hash.ext</span>
      </div>
      <ol className={styles.builds} aria-live="polite" aria-label="Builds realizados">
        {builds.map((b) => (
          <motion.li
            key={b.n}
            data-verdict={b.verdict}
            initial={reduce ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className={styles.chipNote}>Build {b.n}</span>
            <code>dist/assets/{b.name}</code>
            <span>{VERDICT[b.verdict]}</span>
          </motion.li>
        ))}
      </ol>
      <p className={styles.disclaimer}>
        Simulado: el hash sigue la misma idea que Vite (mismo contenido, mismo nombre), pero no es
        su algoritmo exacto.
      </p>
    </div>
  )
}
