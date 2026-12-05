import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { explainPath } from '../../content/fileExplanations'
import { VANILLA_TEMPLATE } from '../../content/viteTemplate'
import styles from './Visuals.module.css'

/** Orden en que se muestran los archivos de la plantilla real */
const FILES = Object.keys(VANILLA_TEMPLATE).sort((a, b) => {
  const depth = (p: string) => p.split('/').length
  return depth(a) - depth(b) || a.localeCompare(b)
})

/**
 * La plantilla vanilla real aparece archivo a archivo, como al ejecutar create-vite.
 * Cada archivo se puede pulsar para leer para qué sirve.
 */
export function ScaffoldTree() {
  const reduce = useReducedMotion()
  const [run, setRun] = useState(0)
  const [shown, setShown] = useState(reduce ? FILES.length : 0)
  const [selected, setSelected] = useState<string>('index.html')

  // Un archivo nuevo cada 220 ms hasta mostrar la plantilla entera
  useEffect(() => {
    if (reduce || shown >= FILES.length) return
    const t = setTimeout(() => setShown((n) => n + 1), 220)
    return () => clearTimeout(t)
  }, [shown, reduce])

  return (
    <div className={styles.visual}>
      <div className={styles.split}>
        <ul className={styles.fileList} aria-label="Archivos de la plantilla vanilla">
          <li className={styles.fileRoot}>📁 mi-web/</li>
          {FILES.slice(0, shown).map((path) => (
            <motion.li
              key={`${run}-${path}`}
              initial={reduce ? false : { opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              style={{ paddingLeft: `${(path.split('/').length - 1) * 1}rem` }}
            >
              <button
                type="button"
                className={styles.fileButton}
                aria-pressed={selected === path}
                onClick={() => setSelected(path)}
              >
                {path.includes('/') ? path.slice(path.lastIndexOf('/') + 1) : path}
                {path.includes('/') && (
                  <span className={styles.chipNote}>
                    {' '}
                    · {path.slice(0, path.lastIndexOf('/'))}/
                  </span>
                )}
              </button>
            </motion.li>
          ))}
        </ul>
        <div className={styles.explain} aria-live="polite">
          <code>{selected}</code>
          <p>{explainPath(selected) ?? 'Archivo de la plantilla.'}</p>
        </div>
      </div>
      <div className={styles.controls}>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setShown(reduce ? FILES.length : 0)
            setRun((r) => r + 1)
          }}
        >
          ↺ Generar de nuevo
        </button>
        <span className={styles.legend}>
          {shown} de {FILES.length} archivos · plantilla real de create-vite
        </span>
      </div>
    </div>
  )
}
