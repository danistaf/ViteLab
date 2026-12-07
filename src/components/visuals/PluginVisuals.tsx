/**
 * Visuales de la fase 10 (plugins): la tubería de hooks, @vitejs/plugin-legacy y el mapa
 * del bundle. Las salidas y los pesos son de ejecuciones reales de Vite 8.4.1.
 */
import { useId, useMemo, useState } from 'react'
import { BUNDLE_STATS, LEGACY_INDEX_HTML } from '../../content/pluginFiles'
import { useProjectStore } from '../../store/project'
import {
  BUILD_PIPELINE,
  BUNDLE_DATASETS,
  DEV_PIPELINE,
  LEGACY_VIEW,
  chunkItems,
  groupTotals,
  pluginsOnHook,
  projectPlugins,
  squarify,
  type BundleDatasetId,
  type Measure,
} from './pluginModels'
import styles from './Visuals.module.css'

function Choice<T extends string>({
  legend,
  value,
  options,
  onChange,
}: {
  legend: string
  value: T
  options: { id: T; label: string }[]
  onChange: (v: T) => void
}) {
  const name = useId()
  return (
    <fieldset className={styles.chips}>
      <legend className={styles.caption}>{legend}</legend>
      {options.map((o) => (
        <label key={o.id} className={styles.chip} data-checked={value === o.id}>
          <input
            type="radio"
            name={name}
            checked={value === o.id}
            onChange={() => onChange(o.id)}
          />
          {o.label}
        </label>
      ))}
    </fieldset>
  )
}

/** Lección 33: en qué momento llama Vite a cada hook y qué plugins del proyecto lo usan */
export function PluginPipeline() {
  const vfs = useProjectStore((s) => s.vfs)
  const plugins = useMemo(() => projectPlugins(vfs), [vfs])
  const [command, setCommand] = useState<'build' | 'serve'>('build')
  const [step, setStep] = useState(0)
  const rows = command === 'build' ? BUILD_PIPELINE : DEV_PIPELINE
  const current = Math.min(step, rows.length - 1)
  return (
    <div className={styles.visual}>
      <Choice<'build' | 'serve'>
        legend="Orden"
        value={command}
        options={[
          { id: 'build', label: 'npm run build' },
          { id: 'serve', label: 'npm run dev' },
        ]}
        onChange={(v) => {
          setCommand(v)
          setStep(0)
        }}
      />
      <p className={styles.caption}>
        Plugins de tu proyecto, en el orden en que Vite los llama (pre, normales, post):{' '}
        {plugins.length === 0
          ? 'ninguno.'
          : plugins
              .map(
                (p) =>
                  `${p.name}${p.enforce ? ` (${p.enforce})` : ''}${p.apply ? ` (solo ${p.apply === 'build' ? 'build' : 'dev'})` : ''}`,
              )
              .join(' → ')}
      </p>
      <div className={styles.controls}>
        <button
          type="button"
          onClick={() => setStep(Math.max(0, current - 1))}
          disabled={current === 0}
        >
          Anterior
        </button>
        <button
          type="button"
          onClick={() => setStep(Math.min(rows.length - 1, current + 1))}
          disabled={current === rows.length - 1}
        >
          Siguiente
        </button>
        <span className={styles.caption} aria-live="polite">
          Paso {current + 1} de {rows.length}
        </span>
      </div>
      <ol
        className={styles.pipeline}
        aria-label={`Hooks de ${command === 'build' ? 'npm run build' : 'npm run dev'}`}
      >
        {rows.map((r, i) => {
          const state = i < current ? 'done' : i === current ? 'running' : 'pending'
          if (r.kind === 'log') {
            return (
              <li
                key={`log-${i}`}
                data-state={state}
                aria-current={i === current ? 'step' : undefined}
              >
                <span aria-hidden="true">›</span>
                <p>
                  <code className={styles.hookLog}>{r.text}</code>
                </p>
              </li>
            )
          }
          const users = pluginsOnHook(plugins, r.hook, command)
          return (
            <li
              key={`${r.hook}-${i}`}
              data-state={state}
              aria-current={i === current ? 'step' : undefined}
            >
              <span aria-hidden="true">{i < current ? '✓' : '•'}</span>
              <div>
                <p>
                  <strong>
                    <code>{r.hook}</code>
                  </strong>{' '}
                  {r.text}
                </p>
                {i === current && r.detail && <p className={styles.caption}>{r.detail}</p>}
                {users.length > 0 && (
                  <p className={styles.chipNote}>
                    Lo usa{users.length > 1 ? 'n' : ''}: {users.map((u) => u.name).join(', ')}
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      <p className={styles.disclaimer}>
        Orden real de Vite 8.4.1 con un plugin que escribe en cada hook (lecciones 32 y 33). Las
        líneas con › son las que escribe Vite en la terminal. Los hooks de cada plugin son los que
        tienen vite-imagetools 12, vite-plugin-image-optimizer 2 y vite-plugin-html-inject 1.2.
      </p>
    </div>
  )
}

/** Lección 34: el mismo build con y sin @vitejs/plugin-legacy, y qué descarga cada navegador */
export function LegacyBuild() {
  const [legacy, setLegacy] = useState<'no' | 'si'>('si')
  const scripts = LEGACY_INDEX_HTML.split('\n')
    .map((l) => l.trim())
    .filter((l) => /<script/.test(l))
    .map((l) => (l.length > 110 ? `${l.slice(0, 107)}…` : l))
  return (
    <div className={styles.visual}>
      <Choice<'no' | 'si'>
        legend="vite.config.js"
        value={legacy}
        options={[
          { id: 'no', label: 'Sin plugin-legacy' },
          { id: 'si', label: 'Con legacy()' },
        ]}
        onChange={setLegacy}
      />
      <pre
        tabIndex={0}
        className={styles.cssOut}
        aria-label="JS, CSS y HTML del informe de npm run build"
      >
        {(legacy === 'si' ? LEGACY_VIEW.legacy : LEGACY_VIEW.modern).join('\n')}
      </pre>
      {legacy === 'si' ? (
        <>
          <p className={styles.caption}>
            Vite construye {LEGACY_VIEW.passes} veces: primero los archivos -legacy (con SystemJS y
            los polyfills) y después los modernos. El index.html enlaza los dos:
          </p>
          <pre
            tabIndex={0}
            className={styles.cssOut}
            aria-label="Etiquetas script de dist/index.html"
          >
            {scripts.join('\n')}
          </pre>
          <table className={styles.urlTable}>
            <caption className={styles.caption}>Qué JavaScript descarga cada navegador</caption>
            <thead>
              <tr>
                <th scope="col">Navegador</th>
                <th scope="col">Descarga</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Moderno (entiende type=&quot;module&quot;)</td>
                <td>
                  index-DDAlJKrF.js (3,58 kB). Ignora los <code>&lt;script nomodule&gt;</code>.
                </td>
              </tr>
              <tr>
                <td>Antiguo (sin módulos)</td>
                <td>polyfills-legacy (32,08 kB) e index-legacy (2,91 kB)</td>
              </tr>
            </tbody>
          </table>
        </>
      ) : (
        <p className={styles.caption}>
          Sin el plugin, solo hay JS moderno: un navegador sin módulos no ejecuta nada.
        </p>
      )}
      <p className={styles.disclaimer}>
        Builds reales con Vite 8.4.1 y @vitejs/plugin-legacy 8.2.4 (legacy() sin opciones), con el
        proyecto de la lección 32. No se simula en tu proyecto: aquí solo se enseña.
      </p>
    </div>
  )
}

const GROUP_CLASS: Record<string, string> = {
  'tu código': 'treeOwn',
  'Vite y Rolldown': 'treeVite',
  lodash: 'treeDep',
  'lodash-es': 'treeDep',
}

const kb = (bytes: number) =>
  `${(bytes / 1000).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kB`

/** Lecciones 35 y 36: mapa del bundle con los datos reales de rollup-plugin-visualizer */
export function BundleMap() {
  const [dataset, setDataset] = useState<BundleDatasetId>('proyecto')
  const [measure, setMeasure] = useState<Measure>('rendered')
  const [selected, setSelected] = useState<string | null>(null)
  const data = BUNDLE_STATS[dataset]
  const main = data.chunks[0]!
  const cells = useMemo(() => squarify(chunkItems(main, measure)), [main, measure])
  const total = cells.reduce((s, c) => s + c.value, 0)
  const pick = main.modules.find((m) => m.id === selected)
  const info = BUNDLE_DATASETS.find((d) => d.id === dataset)!
  return (
    <div className={styles.visual}>
      <div className={styles.controls}>
        <Choice<BundleDatasetId>
          legend="Build"
          value={dataset}
          options={BUNDLE_DATASETS}
          onChange={(v) => {
            setDataset(v)
            setSelected(null)
          }}
        />
        <Choice<Measure>
          legend="Medida"
          value={measure}
          options={[
            { id: 'rendered', label: 'Código' },
            { id: 'gzip', label: 'Con gzip' },
          ]}
          onChange={setMeasure}
        />
      </div>
      <p className={styles.caption}>
        {info.note} dist/assets/{main.file.replace('assets/', '')}:{' '}
        {main.kB.toLocaleString('es-ES')} kB (gzip {main.gzipKB.toLocaleString('es-ES')} kB). «✓{' '}
        {data.transformed} modules transformed.»
      </p>
      <div className={styles.treemap} role="group" aria-label={`Módulos de ${main.file}`}>
        {cells.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`${styles.treeCell} ${styles[GROUP_CLASS[c.group] ?? 'treeOwn']}`}
            style={{
              left: `${c.x}%`,
              top: `${(c.y / 60) * 100}%`,
              width: `${c.w}%`,
              height: `${(c.h / 60) * 100}%`,
            }}
            aria-pressed={selected === c.id}
            aria-label={`${c.id}: ${c.value} bytes, ${Math.round((c.value / total) * 100)} %`}
            onClick={() => setSelected(c.id)}
          >
            {c.w * c.h > 120 ? c.id.split('/').pop() : ''}
          </button>
        ))}
      </div>
      <p className={styles.caption} aria-live="polite">
        {pick
          ? `${pick.id}: ${pick.rendered.toLocaleString('es-ES')} bytes de código (${pick.gzip.toLocaleString('es-ES')} con gzip), el ${Math.round((pick[measure] / total) * 100)} % del archivo.`
          : 'Pulsa un rectángulo para ver el módulo. El área es proporcional a su peso.'}
      </p>
      <ul className={styles.legend} aria-label="Peso por origen">
        {groupTotals(data, measure).map(([g, v]) => (
          <li key={g}>
            <span
              className={`${styles.swatch} ${styles[GROUP_CLASS[g] ?? 'treeOwn']}`}
              aria-hidden="true"
            />
            {g}: {kb(v)}
          </li>
        ))}
      </ul>
      <p className={styles.disclaimer}>
        Datos reales de rollup-plugin-visualizer 7.3.0 (plantilla raw-data) con Vite 8.4.1. Mide el
        código de cada módulo después del tree shaking y antes de minificar: por eso la suma es
        mayor que el archivo final. style.css e index.html pesan 0 en el JS (el CSS va a su propio
        archivo) y contacto.js está en su propio archivo (
        {data.chunks[1] ? `${data.chunks[1].kB.toLocaleString('es-ES')} kB` : '—'}).
      </p>
    </div>
  )
}
