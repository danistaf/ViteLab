/**
 * Visuales de la fase 11 (arquitectura y organización). Todas leen el proyecto del alumno:
 * cambian en cuanto mueve, renombra o reparte un archivo.
 */
import { useMemo, useState } from 'react'
import { useProjectStore } from '../../store/project'
import { LAYERS, architecture, namingReport, responsibilities } from './architectureModels'
import styles from './Visuals.module.css'

const short = (p: string) => p.replace(/^src\//, '')

/** Lección 37: qué archivo importa a cuál, por capas */
export function ArchitectureMap() {
  const vfs = useProjectStore((s) => s.vfs)
  const modules = useMemo(() => architecture(vfs), [vfs])
  const [selected, setSelected] = useState<string | null>(null)
  const pick = modules.find((m) => m.path === selected)
  const related = new Set(pick ? [...pick.imports.map((i) => i.path), ...pick.importers] : [])
  const main = modules.find((m) => m.layer === 'entrada')
  return (
    <div className={styles.visual}>
      <div className={styles.archLayers}>
        {LAYERS.map((layer) => {
          const items = modules.filter((m) => m.layer === layer.id)
          if (items.length === 0) return null
          return (
            <section key={layer.id} className={styles.lane} aria-label={layer.label}>
              <h4 className={styles.laneTitle}>{layer.label}</h4>
              <p className={styles.chipNote}>{layer.text}</p>
              <ul className={styles.archList}>
                {items.map((m) => (
                  <li key={m.path}>
                    <button
                      type="button"
                      className={styles.fileButton}
                      aria-pressed={selected === m.path}
                      data-related={related.has(m.path)}
                      onClick={() => setSelected(selected === m.path ? null : m.path)}
                    >
                      {short(m.path)}
                      {/\.(js|css)$/.test(m.path) && (
                        <span className={styles.chipNote}> · {m.lines} líneas</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      <p className={styles.caption} aria-live="polite">
        {pick
          ? `${short(pick.path)} importa ${
              pick.imports.length
                ? pick.imports
                    .map((i) => `${short(i.path)}${i.lazy ? ' (con import())' : ''}`)
                    .join(', ')
                : 'nada'
            }. Lo importa${pick.importers.length > 1 ? 'n' : ''}: ${
              pick.importers.length ? pick.importers.map(short).join(', ') : 'nadie'
            }.`
          : 'Pulsa un archivo para ver qué importa y quién lo importa.'}
      </p>
      {main && (
        <p className={styles.caption}>
          {main.lines > 20
            ? `${short(main.path)} tiene ${main.lines} líneas y hace de todo: pinta la portada y el pie, y prepara el contacto.`
            : `${short(main.path)} tiene ${main.lines} líneas: solo monta las partes de la página.`}
        </p>
      )}
      <p className={styles.disclaimer}>
        Calculado con los import de tu proyecto, como los sigue Vite desde index.html.
      </p>
    </div>
  )
}

/** Lección 38: los nombres del proyecto, con las convenciones del curso */
export function NamingCheck() {
  const vfs = useProjectStore((s) => s.vfs)
  const checks = useMemo(() => namingReport(vfs), [vfs])
  const [onlyBad, setOnlyBad] = useState(false)
  const bad = checks.filter((c) => !c.ok)
  // Los que no siguen la convención, primero
  const shown = onlyBad ? bad : [...bad, ...checks.filter((c) => c.ok)]
  return (
    <div className={styles.visual}>
      <label className={styles.chip} data-checked={onlyBad}>
        <input type="checkbox" checked={onlyBad} onChange={(e) => setOnlyBad(e.target.checked)} />
        Solo los que no siguen la convención ({bad.length})
      </label>
      <table className={styles.urlTable}>
        <caption className={styles.caption}>
          Archivos y carpetas en minúsculas con guiones; funciones en camelCase; clases CSS en
          minúsculas con guiones
        </caption>
        <thead>
          <tr>
            <th scope="col">Nombre</th>
            <th scope="col">Tipo</th>
            <th scope="col">Revisión</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((c) => (
            <tr key={`${c.kind}:${c.name}`} data-ok={c.ok}>
              <td>
                <code>{c.name}</code>
              </td>
              <td>{c.kind}</td>
              <td>{c.ok ? '✓' : `× ${c.problem}. Mejor: ${c.suggestion}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.disclaimer}>
        Revisa src/ y public/. Los nombres que fijan las herramientas (README.md, .env…) no se
        revisan.
      </p>
    </div>
  )
}

/** Lección 39: qué hace cada módulo JS y si tiene pruebas */
export function ResponsibilityCheck() {
  const vfs = useProjectStore((s) => s.vfs)
  const rows = useMemo(() => responsibilities(vfs), [vfs])
  return (
    <div className={styles.visual}>
      <table className={styles.urlTable}>
        <caption className={styles.caption}>Los módulos JS de src/ y lo que hace cada uno</caption>
        <thead>
          <tr>
            <th scope="col">Módulo</th>
            <th scope="col">Líneas</th>
            <th scope="col">Qué hace</th>
            <th scope="col">Pruebas</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.path} data-ok={r.jobs.length <= 3}>
              <td>
                <code>{short(r.path)}</code>
              </td>
              <td>{r.lines}</td>
              <td>{r.jobs.join(', ') || '—'}</td>
              <td>
                {r.tested
                  ? '✓ tiene'
                  : r.dom
                    ? 'no (toca el DOM: más difícil de probar)'
                    : r.exports.length
                      ? 'no, y se podría'
                      : 'no'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.disclaimer}>
        Se deduce leyendo el código (innerHTML, addEventListener, import.meta.env…): es una
        orientación, no una regla. Un módulo con muchas tareas distintas es candidato a dividirse.
      </p>
    </div>
  )
}
