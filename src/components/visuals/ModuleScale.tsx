import { useId, useState } from 'react'
import styles from './Visuals.module.css'

const USED_BY_PAGE = 20

/**
 * Modelo ilustrativo: cuántos módulos hay que procesar antes de ver la página
 * según el tamaño del proyecto, empaquetando todo o sirviendo bajo demanda.
 */
export function ModuleScale() {
  const [modules, setModules] = useState(50)
  const id = useId()
  const vite = Math.min(USED_BY_PAGE, modules)
  const max = 1000

  return (
    <div className={styles.visual}>
      <label htmlFor={id} className={styles.sliderLabel}>
        Módulos del proyecto: <strong>{modules}</strong>
      </label>
      <input
        id={id}
        type="range"
        min={10}
        max={max}
        step={10}
        value={modules}
        onChange={(e) => setModules(Number(e.target.value))}
        className={styles.slider}
      />
      <p className={styles.caption}>
        Módulos que hay que procesar antes de ver una página que usa {USED_BY_PAGE}:
      </p>
      <Bar label="Empaquetar todo" value={modules} max={max} tone="bundle" />
      <Bar label="Vite (bajo demanda)" value={vite} max={max} tone="vite" />
      <p className={styles.disclaimer}>
        Modelo simplificado: Vite también prepara una vez las dependencias de node_modules al
        arrancar.
      </p>
    </div>
  )
}

function Bar({
  label,
  value,
  max,
  tone,
}: {
  label: string
  value: number
  max: number
  tone: 'bundle' | 'vite'
}) {
  return (
    <div className={styles.barRow}>
      <span className={styles.barLabel}>{label}</span>
      <div
        className={styles.barTrack}
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
      >
        <div
          className={styles.barFill}
          data-tone={tone}
          style={{ width: `${Math.max(1, (value / max) * 100)}%` }}
        />
      </div>
      <span className={styles.barValue}>{value}</span>
    </div>
  )
}
