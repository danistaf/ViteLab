import { useId, useState } from 'react'
import { CAPTURED } from '../../content/realOutputs'
import { meetsViteRequirement } from './models'
import styles from './Visuals.module.css'

/** Versiones de Node para probar. La captura real del curso usó v22.14.0. */
const VERSIONS = [
  'v18.20.8',
  'v20.11.1',
  'v20.19.0',
  'v21.7.3',
  'v22.11.0',
  'v22.12.0',
  CAPTURED.node,
  'v24.11.1',
]

/** Comprobador interactivo: ¿esta versión de Node sirve para Vite 8? */
export function EnvCheck() {
  const [version, setVersion] = useState(VERSIONS[1]!)
  const name = useId()
  const ok = meetsViteRequirement(version)

  return (
    <div className={styles.visual}>
      <fieldset className={styles.chips}>
        <legend className={styles.caption}>Elige la versión de Node de un equipo:</legend>
        {VERSIONS.map((v) => (
          <label key={v} className={styles.chip} data-checked={v === version}>
            <input
              type="radio"
              name={name}
              value={v}
              checked={v === version}
              onChange={() => setVersion(v)}
            />
            {v}
            {v === CAPTURED.node && <span className={styles.chipNote}> (captura)</span>}
          </label>
        ))}
      </fieldset>
      <div className={styles.verdict} data-ok={ok} role="status" aria-live="polite">
        <span aria-hidden="true">{ok ? '✅' : '⛔'}</span>
        <div>
          <strong>
            {ok ? `Node ${version}: Vite 8 funciona` : `Node ${version}: Vite 8 no arranca`}
          </strong>
          <p className={styles.caption}>
            {ok
              ? 'Cumple el mínimo. npm viene incluido con Node.'
              : 'Hace falta Node 20.19 o superior, o 22.12 o superior. Actualiza Node desde nodejs.org.'}
          </p>
        </div>
      </div>
      <p className={styles.disclaimer}>
        Requisito publicado en la documentación de Vite 8 (comprobado el 5 dic 2026). Las ramas
        impares, como la 21, no tienen soporte largo.
      </p>
    </div>
  )
}
