/**
 * Visuales de la fase 13 (calidad y automatización). Todas leen el proyecto del alumno y
 * cambian en cuanto edita la configuración, prepara archivos o hace commit.
 */
import { useMemo, useState } from 'react'
import { useProjectStore } from '../../store/project'
import {
  ciChecks,
  describeHookCommand,
  eslintReport,
  hookState,
  prettierChanges,
  stagedTasks,
  visibleDiff,
} from './qualityModels'
import styles from './Visuals.module.css'

/** Lección 46: el informe de ESLint del proyecto, con dos interruptores */
export function EslintReport() {
  const vfs = useProjectStore((s) => s.vfs)
  const [browserGlobals, setBrowserGlobals] = useState(true)
  const [ignoreDist, setIgnoreDist] = useState(true)
  const report = useMemo(
    () => eslintReport(vfs, { browserGlobals, ignoreDist }),
    [vfs, browserGlobals, ignoreDist],
  )
  const byFile = [...new Set(report.problems.map((p) => p.path))]
  return (
    <div className={styles.visual}>
      <fieldset className={styles.chips}>
        <legend className={styles.chipNote}>Prueba la configuración (no cambia tu archivo)</legend>
        <label className={styles.chip} data-checked={browserGlobals}>
          <input
            type="checkbox"
            checked={browserGlobals}
            onChange={(e) => setBrowserGlobals(e.target.checked)}
          />
          globals.browser
        </label>
        <label className={styles.chip} data-checked={ignoreDist}>
          <input
            type="checkbox"
            checked={ignoreDist}
            onChange={(e) => setIgnoreDist(e.target.checked)}
          />
          globalIgnores([&apos;dist&apos;])
        </label>
      </fieldset>
      <p className={styles.status} aria-live="polite">
        {report.files.length} archivos revisados ·{' '}
        {report.problems.length === 0
          ? 'ningún problema: npm run lint no escribe nada'
          : `${report.problems.length} problema${report.problems.length === 1 ? '' : 's'}`}
      </p>
      {byFile.map((path) => (
        <table key={path} className={styles.urlTable}>
          <caption className={styles.caption}>
            <code>{path}</code>
          </caption>
          <thead>
            <tr>
              <th scope="col">Línea:columna</th>
              <th scope="col">Problema</th>
              <th scope="col">Regla</th>
            </tr>
          </thead>
          <tbody>
            {report.problems
              .filter((p) => p.path === path)
              .map((p) => (
                <tr key={`${p.line}:${p.column}:${p.rule}`} data-ok="false">
                  <td>
                    {p.line}:{p.column}
                  </td>
                  <td>{p.message}</td>
                  <td>
                    <code>{p.rule}</code>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      ))}
      {ignoreDist ? null : (
        <p className={styles.caption}>
          Sin globalIgnores, ESLint también lee dist/ (si existe). Es código generado: revisarlo es
          perder tiempo.
        </p>
      )}
      <p className={styles.disclaimer}>
        {report.configured
          ? 'Con tu eslint.config.js.'
          : 'Todavía no hay eslint.config.js: se enseña lo que haría la configuración del curso.'}{' '}
        Simulación de dos reglas recomendadas (no-unused-vars y no-undef), comprobada con ESLint
        10.16.0 en este proyecto.
      </p>
    </div>
  )
}

/** Lección 47: lo que cambiaría prettier --write */
export function PrettierDiff() {
  const vfs = useProjectStore((s) => s.vfs)
  const { checked, changes } = useMemo(() => prettierChanges(vfs), [vfs])
  const [open, setOpen] = useState<string | null>(null)
  const shown = changes.find((c) => c.path === open) ?? changes[0]
  return (
    <div className={styles.visual}>
      <p className={styles.status} aria-live="polite">
        {changes.length === 0
          ? `Los ${checked} archivos que revisa Prettier ya tienen el formato: --check daría «All matched files use Prettier code style!»`
          : `${changes.length} de ${checked} archivos cambiarían con prettier --write`}
      </p>
      {changes.length > 0 && (
        <div className={styles.controls} role="group" aria-label="Archivos que cambiarían">
          {changes.map((c) => (
            <button
              key={c.path}
              type="button"
              className={styles.fileButton}
              aria-pressed={shown?.path === c.path}
              onClick={() => setOpen(c.path)}
            >
              {c.path}
              {!c.exact && <span className={styles.chipNote}> · aproximado</span>}
            </button>
          ))}
        </div>
      )}
      {shown && (
        <pre tabIndex={0} className={styles.cssOut} aria-label={`Cambios en ${shown.path}`}>
          {visibleDiff(shown.diff).map((d, i) =>
            d === null ? (
              <span key={i} className={styles.codeLine} data-gap="true">
                ⋯
              </span>
            ) : (
              <span
                key={i}
                className={styles.codeLine}
                data-prefixed={d.type !== 'same'}
                data-removed={d.type === 'remove'}
              >
                {d.type === 'add' ? '+ ' : d.type === 'remove' ? '- ' : '  '}
                {d.text}
              </span>
            ),
          )}
        </pre>
      )}
      <p className={styles.disclaimer}>
        Para los archivos del curso, el resultado es el de Prettier 3.10.2 real. Si escribes algo
        nuevo, se aplican reglas sencillas y se marca como aproximado.
      </p>
    </div>
  )
}

/** Lección 48: qué pasa al hacer git commit con Husky */
export function HookFlow() {
  const vfs = useProjectStore((s) => s.vfs)
  const h = useMemo(() => hookState(vfs), [vfs])
  const steps: { title: string; text: string; state: 'done' | 'running' | 'idle' }[] = [
    {
      title: 'git commit -m "…"',
      text: 'Pides a Git que guarde lo preparado.',
      state: 'done',
    },
    {
      title: 'Hook pre-commit',
      text: !h.active
        ? 'No hay hooks activos: Git pasa directamente al commit. (npx husky init los activa.)'
        : h.commands === null
          ? 'Hooks activos, pero falta .husky/pre-commit.'
          : `Git ejecuta .husky/pre-commit: ${h.commands.map((c) => `«${c}» (${describeHookCommand(c, h.scripts)})`).join(', ') || 'está vacío'}.`,
      state: h.active && h.commands?.length ? 'running' : 'idle',
    },
    {
      title: '¿Termina bien?',
      text: 'Si alguna orden falla (código distinto de 0), Husky escribe «husky - pre-commit script failed» y no hay commit. Los archivos siguen preparados.',
      state: h.active && h.commands?.length ? 'running' : 'idle',
    },
    {
      title: 'Commit',
      text: 'Solo si todo ha ido bien, Git crea el commit.',
      state: 'done',
    },
  ]
  return (
    <div className={styles.visual}>
      <ol className={styles.pipeline}>
        {steps.map((s, i) => (
          <li key={s.title} data-state={s.state}>
            <span aria-hidden="true">{i + 1}</span>
            <p>
              <strong>{s.title}</strong> · {s.text}
            </p>
          </li>
        ))}
      </ol>
      <p className={styles.caption}>
        {!h.hasRepo
          ? 'El proyecto no tiene repositorio Git.'
          : !h.huskyInstalled
            ? 'Husky no está instalado: npm install -D husky.'
            : h.active
              ? 'Husky está activo (core.hooksPath = .husky/_). Con git commit --no-verify Git se salta el hook.'
              : 'Husky está instalado pero no activo: ejecuta npx husky init.'}
      </p>
      <p className={styles.disclaimer}>Calculado con tu .husky/pre-commit y tu package.json.</p>
    </div>
  )
}

/** Lección 49: archivos preparados y tareas de lint-staged */
export function StagedTasks() {
  const vfs = useProjectStore((s) => s.vfs)
  const { config, rows, hasRepo } = useMemo(() => stagedTasks(vfs), [vfs])
  return (
    <div className={styles.visual}>
      {config ? (
        <ul className={styles.checkList} aria-label="Configuración de lint-staged">
          {Object.entries(config).map(([glob, tasks]) => (
            <li key={glob}>
              <code>{glob}</code> → {tasks.join(', ')}
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.caption}>
          package.json no tiene todavía la clave &quot;lint-staged&quot;. Por ejemplo:{' '}
          <code>&quot;*.js&quot;: &quot;eslint&quot;</code>.
        </p>
      )}
      <table className={styles.urlTable}>
        <caption className={styles.caption}>
          Archivos preparados (git add) y lo que lint-staged ejecutaría con cada uno
        </caption>
        <thead>
          <tr>
            <th scope="col">Archivo preparado</th>
            <th scope="col">Tareas</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={2}>
                {hasRepo
                  ? 'No hay archivos preparados. Cambia uno y haz git add para verlo aquí.'
                  : 'El proyecto no tiene repositorio Git.'}
              </td>
            </tr>
          ) : (
            rows.map((r) => (
              <tr key={r.path}>
                <td>
                  <code>{r.path}</code>
                </td>
                <td>
                  {r.tasks.length
                    ? r.tasks.map((t) => `${t.task} (${t.glob})`).join(' · ')
                    : 'ninguna: no coincide con ningún patrón'}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
      <p className={styles.disclaimer}>
        Un patrón sin barra (*.js) se compara con el nombre del archivo, esté en la carpeta que
        esté.
      </p>
    </div>
  )
}

/** Lección 50: el workflow de GitHub Actions con el último commit subido */
export function CiChecks() {
  const vfs = useProjectStore((s) => s.vfs)
  const [sneak, setSneak] = useState(false)
  const { published, unpushed, run } = useMemo(() => ciChecks(vfs, sneak), [vfs, sneak])
  const pending =
    unpushed > 0
      ? ` Tienes ${unpushed} commit${unpushed === 1 ? '' : 's'} sin subir: git push los manda a GitHub.`
      : ''
  if (!published || !run) {
    return (
      <div className={styles.visual}>
        <p className={styles.caption}>
          {published
            ? `El último commit en GitHub (${published.id} ${published.message}) no tiene todavía un workflow que construya la web.${pending}`
            : 'Todavía no hay nada en GitHub: haz git push para ver la ejecución.'}
        </p>
      </div>
    )
  }
  const icon = { ok: '✓', fail: '✗', skipped: '–' } as const
  return (
    <div className={styles.visual}>
      <label className={styles.chip} data-checked={sneak}>
        <input type="checkbox" checked={sneak} onChange={(e) => setSneak(e.target.checked)} />
        Probar con un error colado con --no-verify
      </label>
      <p className={styles.status}>
        Último commit en GitHub: <code>{published.id}</code> {published.message}
        {pending && <span className={styles.chipNote}>{pending}</span>}
      </p>
      <ol className={styles.pipeline} aria-label={`Pasos de ${run.workflow}`}>
        {run.steps.map((s, i) => (
          <li
            key={`${i}-${s.name}`}
            data-state={s.status === 'ok' ? 'done' : s.status === 'fail' ? 'failed' : 'skipped'}
          >
            <span aria-hidden="true">{icon[s.status]}</span>
            <p>
              <strong>{s.name}</strong>
              {s.run && (
                <>
                  {' '}
                  · <code>{s.run}</code>
                </>
              )}
              {s.status === 'skipped' ? ' · no se ejecuta' : s.detail ? ` · ${s.detail}` : ''}
            </p>
          </li>
        ))}
      </ol>
      <p className={styles.verdict} data-ok={run.ok} aria-live="polite">
        {run.ok
          ? 'El job termina bien: la web se publica con este commit.'
          : 'El job falla: los pasos siguientes no se ejecutan y la web publicada no cambia.'}
      </p>
      <p className={styles.disclaimer}>
        Simulación con el motor del curso sobre los archivos del commit subido (no es una ejecución
        real en GitHub). Los pasos «uses:» se dan por correctos.
      </p>
    </div>
  )
}
