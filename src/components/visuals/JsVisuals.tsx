/**
 * Visuales de la fase 7 (JavaScript). Leen el proyecto del alumno y el build simulado,
 * que usa salidas reales de Vite 8.4.1 cuando el código coincide con una captura.
 */
import { motion, useReducedMotion } from 'motion/react'
import { useId, useMemo, useState } from 'react'
import { LAB_FUNCTIONS } from '../../content/courseJs'
import { TREE_SHAKING_LAB } from '../../content/jsBuilds'
import { devEnvPrelude, MODULEPRELOAD_POLYFILL } from '../../engine/js/bundle'
import { formatKb } from '../../engine/simulator/build'
import { configBase } from '../../engine/terminal/terminal'
import { useProjectStore } from '../../store/project'
import { bytesOf, envRows, jsReport, loadRows, projectModules } from './jsModels'
import styles from './Visuals.module.css'

// Como vite build: kB truncados a dos decimales
const kB = (n: number) => `${formatKb(n)} kB`

function Approximate({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <p className={styles.caption} role="note">
      ⚠ Tu código no coincide con ningún build real capturado: el resultado es una aproximación.
    </p>
  )
}

/** Lección 20: los módulos del proyecto, qué exportan y qué importan */
export function EsModules() {
  const vfs = useProjectStore((s) => s.vfs)
  const reduce = useReducedMotion()
  const modules = useMemo(() => projectModules(vfs), [vfs])
  if (modules.length === 0) return <p className={styles.caption}>La página no carga JavaScript.</p>
  const short = (p: string) => p.replace(/^src\/js\//, '')
  return (
    <div className={styles.visual}>
      <ol className={styles.moduleList} aria-label="Módulos JavaScript de la página">
        {modules.map((m, i) => (
          <motion.li
            key={m.path}
            data-lazy={m.lazy}
            initial={reduce ? false : { opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: reduce ? 0 : i * 0.25 }}
          >
            <p>
              <strong>{short(m.path)}</strong>
              {m.lazy ? ' · se carga con import() cuando hace falta' : ''}
            </p>
            {m.exports.length > 0 && (
              <p className={styles.caption}>
                export: <code>{m.exports.join(', ')}</code>
              </p>
            )}
            {m.imports.map((imp) => (
              <p key={`${imp.from}-${imp.dynamic}`} className={styles.caption}>
                {imp.dynamic ? 'import() de ' : 'import '}
                {imp.names.length > 0 && <code>{`{ ${imp.names.join(', ')} }`}</code>}
                {imp.names.length > 0 ? ' de ' : ''}
                <code>{imp.from}</code>
              </p>
            ))}
          </motion.li>
        ))}
      </ol>
      <p className={styles.disclaimer}>
        Simulado con tu proyecto. En npm run dev el navegador pide cada módulo por separado, en este
        orden.
      </p>
    </div>
  )
}

/** Lección 20: import.meta.env e import.meta.url en dev y en el build */
export function ImportMetaEnv() {
  const vfs = useProjectStore((s) => s.vfs)
  const rows = useMemo(() => envRows(vfs), [vfs])
  const [mode, setMode] = useState<'dev' | 'build'>('dev')
  const name = useId()
  return (
    <div className={styles.visual}>
      <fieldset className={styles.chips}>
        <legend className={styles.caption}>Valores en:</legend>
        {(['dev', 'build'] as const).map((m) => (
          <label key={m} className={styles.chip} data-checked={mode === m}>
            <input type="radio" name={name} checked={mode === m} onChange={() => setMode(m)} />
            <code>npm run {m}</code>
          </label>
        ))}
      </fieldset>
      <ul className={styles.envList} aria-live="polite">
        {rows.map((r) => (
          <li key={r.key}>
            <code>{r.key}</code>
            <span aria-hidden="true">→</span>
            <code data-mode={mode}>{mode === 'dev' ? r.dev : r.build}</code>
          </li>
        ))}
      </ul>
      {mode === 'dev' ? (
        <>
          <p className={styles.caption}>Vite añade esta línea al principio de main.js en dev:</p>
          <pre tabIndex={0} className={`${styles.cssOut} ${styles.cssWrap}`}>
            {devEnvPrelude(configBase(vfs))}
          </pre>
        </>
      ) : (
        <p className={styles.caption}>
          En el build no queda import.meta.env: cada uso se sustituye por su valor al construir.
        </p>
      )}
      <p className={styles.disclaimer}>
        Valores reales de Vite 8.4.1 con la base de tu vite.config.js. El puerto 5173 es el de npm
        run dev por defecto.
      </p>
    </div>
  )
}

/** Lección 21: tamaño y transformaciones del JS al minificar */
export function JsMinify() {
  const vfs = useProjectStore((s) => s.vfs)
  const r = useMemo(() => jsReport(vfs), [vfs])
  if (!r.ok) return <p className={styles.caption}>El build falla: {r.error}</p>
  const entry = r.chunks.find((c) => !c.lazy)
  const max = Math.max(r.sourceBytes, entry?.bytes ?? 0, r.unminified ? bytesOf(r.unminified) : 0)
  const bars = [
    { label: 'Tu código (src/js)', bytes: r.sourceBytes },
    ...(r.unminified
      ? [{ label: 'Build sin minificar (con el polyfill)', bytes: bytesOf(r.unminified) }]
      : []),
    { label: 'Build minificado (con el polyfill)', bytes: entry?.bytes ?? 0 },
    { label: 'Minificado + gzip', bytes: entry?.gzip ?? 0 },
  ]
  return (
    <div className={styles.visual}>
      {bars.map((b) => (
        <div key={b.label} className={styles.barRow}>
          <span className={styles.caption}>{b.label}</span>
          <div className={styles.barTrack}>
            <div className={styles.barFill} style={{ width: `${(b.bytes / max) * 100}%` }} />
          </div>
          <span className={styles.barValue}>{b.bytes} bytes</span>
        </div>
      ))}
      <p className={styles.caption}>Lo que hace el build con tu código:</p>
      <ul className={styles.explain}>
        {r.changes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <p className={styles.caption}>Tu código en dist/ (sin el polyfill):</p>
      <pre
        tabIndex={0}
        className={`${styles.cssOut} ${styles.cssWrap}`}
        aria-label="JavaScript minificado"
      >
        {r.ownCode}
      </pre>
      <Approximate show={r.approximate} />
      <p className={styles.disclaimer}>
        Simulado con tu proyecto: Vite 8.4.1 minifica el JS con Oxc (build.minify: &apos;oxc&apos;).
      </p>
    </div>
  )
}

/** Lección 22: laboratorio de tree shaking con builds reales */
export function TreeShaking() {
  const vfs = useProjectStore((s) => s.vfs)
  const [mask, setMask] = useState(1)
  const project = useMemo(() => jsReport(vfs), [vfs])
  const lab = TREE_SHAKING_LAB[mask]!
  const own = lab.chunk.slice(MODULEPRELOAD_POLYFILL.length).replace(/^[;,]/, '')
  const kept = (i: number) => (mask & (1 << i)) !== 0
  return (
    <div className={styles.visual}>
      <fieldset className={styles.chips}>
        <legend className={styles.caption}>
          main.js importa las tres funciones de utilidades.js. ¿Cuáles usa?
        </legend>
        {LAB_FUNCTIONS.map((f, i) => (
          <label key={f} className={styles.chip} data-checked={kept(i)}>
            <input type="checkbox" checked={kept(i)} onChange={() => setMask(mask ^ (1 << i))} />
            <code>{f}</code>
          </label>
        ))}
      </fieldset>
      <ul className={styles.checkList} aria-live="polite">
        {LAB_FUNCTIONS.map((f, i) => (
          <li key={f} className={styles.checkItem} data-ok={kept(i)}>
            <span aria-hidden="true">{kept(i) ? '📦' : '🗑️'}</span> <code>{f}</code>{' '}
            {kept(i) ? 'va al build' : 'se queda fuera'}
          </li>
        ))}
      </ul>
      <p className={styles.caption}>
        dist/assets/index-….js: {bytesOf(lab.chunk)} bytes ({bytesOf(own)} de tu código)
      </p>
      <pre
        tabIndex={0}
        className={`${styles.cssOut} ${styles.cssWrap}`}
        aria-label="Código de dist"
      >
        {own || '(nada: sin llamadas no queda código tuyo)'}
      </pre>
      {project.ok && project.fates.length > 0 && (
        <p className={styles.caption}>
          En tu proyecto ahora:{' '}
          {project.fates.map((f) => `${f.name} ${f.kept ? '📦' : '🗑️'}`).join(' · ')}
        </p>
      )}
      <p className={styles.disclaimer}>
        Las 8 combinaciones son builds reales de Vite 8.4.1 con utilidades.js del curso.
      </p>
    </div>
  )
}

/** Lección 23: qué descarga el navegador al abrir la página y al pulsar Contacto */
export function LazyLoading() {
  const vfs = useProjectStore((s) => s.vfs)
  const reduce = useReducedMotion()
  const { rows, approximate } = useMemo(() => loadRows(vfs), [vfs])
  const [clicked, setClicked] = useState(false)
  const [load, setLoad] = useState(0)
  if (rows.length === 0) return <p className={styles.caption}>El build falla.</p>
  const visible = rows.filter((r) => r.when === 'open' || clicked)
  const lazyCount = rows.filter((r) => r.when === 'click').length
  const atOpen = rows.filter((r) => r.when === 'open').reduce((n, r) => n + r.bytes, 0)
  return (
    <div className={styles.visual}>
      <div className={styles.devtools}>
        <div className={styles.devtoolsBar}>
          <span>DevTools · Network (npm run preview)</span>
          <span>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setClicked(false)
                setLoad((n) => n + 1)
              }}
            >
              ⟳ Recargar
            </button>{' '}
            <button type="button" className="btn" onClick={() => setClicked(true)}>
              Pulsar «Contacto»
            </button>
          </span>
        </div>
        <table className={styles.network}>
          <caption className="visually-hidden">Archivos que descarga el navegador</caption>
          <thead>
            <tr>
              <th scope="col">Nombre</th>
              <th scope="col">Cuándo</th>
              <th scope="col">Tamaño</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r, i) => (
              <motion.tr
                key={`${load}-${r.name}`}
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: reduce || r.when === 'click' ? 0 : i * 0.15 }}
              >
                <td>{r.name}</td>
                <td>{r.when === 'open' ? 'al abrir' : 'al pulsar'}</td>
                <td>{kB(r.bytes)}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        <p className={styles.devtoolsFoot} aria-live="polite">
          Al abrir: {kB(atOpen)}.{' '}
          {lazyCount === 0
            ? 'Todo el JavaScript llega al abrir la página.'
            : clicked
              ? 'El fragmento de contacto llegó al pulsar.'
              : `${lazyCount} fragmento espera a que pulses.`}
        </p>
      </div>
      <Approximate show={approximate} />
      <p className={styles.disclaimer}>
        Simulado con el build de tu proyecto (base de vite.config.js incluida). Tamaños sin
        comprimir.
      </p>
    </div>
  )
}
