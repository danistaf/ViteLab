/**
 * Visuales de la fase 9 (configuración avanzada): vite.config.js, alias, variables de
 * entorno, modos, proxy y Vitest. Leen el proyecto del alumno; las salidas de Vite y de
 * Vitest que enseñan son las de ejecuciones reales (Vite 8.4.1 y Vitest 5.1.2).
 */
import { useId, useMemo, useState } from 'react'
import { useProjectStore } from '../../store/project'
import {
  ALIAS_ERRORS,
  aliasRows,
  charDiff,
  envView,
  knownModes,
  proxyRules,
  proxyScenarios,
  sandboxFromProject,
  sandboxResult,
  vitestView,
  type SandboxOptions,
} from './configModels'
import styles from './Visuals.module.css'

function Chips<T extends string | number | boolean>({
  legend,
  value,
  options,
  onChange,
  label = (v) => String(v),
}: {
  legend: string
  value: T
  options: T[]
  onChange: (v: T) => void
  label?: (v: T) => string
}) {
  const name = useId()
  return (
    <fieldset className={styles.chips}>
      <legend className={styles.caption}>{legend}</legend>
      {options.map((o) => (
        <label key={String(o)} className={styles.chip} data-checked={value === o}>
          <input type="radio" name={name} checked={value === o} onChange={() => onChange(o)} />
          {label(o)}
        </label>
      ))}
    </fieldset>
  )
}

/** Lección 28: cambia opciones de vite.config.js y mira qué hace Vite con cada una */
export function ConfigSandbox() {
  const vfs = useProjectStore((s) => s.vfs)
  const initial = useMemo(() => sandboxFromProject(vfs), [vfs])
  const [o, setO] = useState<SandboxOptions>(initial)
  const set = <K extends keyof SandboxOptions>(k: K, v: SandboxOptions[K]) =>
    setO((prev) => ({ ...prev, [k]: v }))
  const r = sandboxResult(o)
  return (
    <div className={styles.visual}>
      <div className={styles.controls}>
        <Chips<SandboxOptions['base']>
          legend="base"
          value={o.base}
          options={['/', '/mi-web/', './']}
          onChange={(v) => set('base', v)}
          label={(v) => `'${v}'`}
        />
        <Chips<number>
          legend="server.port"
          value={o.port}
          options={[5173, 3000, 8080]}
          onChange={(v) => set('port', v)}
        />
        <Chips<SandboxOptions['outDir']>
          legend="build.outDir"
          value={o.outDir}
          options={['dist', 'docs']}
          onChange={(v) => set('outDir', v)}
          label={(v) => `'${v}'`}
        />
        <Chips<boolean>
          legend="build.minify"
          value={o.minify}
          options={[true, false]}
          onChange={(v) => set('minify', v)}
        />
      </div>
      <div className={styles.split}>
        <pre tabIndex={0} className={styles.cssOut} aria-label="vite.config.js con estas opciones">
          {r.config}
        </pre>
        <div aria-live="polite">
          <p>
            <code>npm run dev</code> → <code>{r.devUrl}</code>
          </p>
          <p>
            <code>npm run preview</code> → <code>{r.previewUrl}</code>
          </p>
          <pre tabIndex={0} className={styles.cssOut} aria-label="Salida de npm run build">
            {r.build.join('\n')}
          </pre>
        </div>
      </div>
      {r.notes.map((n) => (
        <p key={n} className={styles.caption}>
          {n}
        </p>
      ))}
      <p className={styles.disclaimer}>
        {r.source === 'real'
          ? 'Salidas de builds reales de Vite 8.4.1 con el proyecto de la lección 27.'
          : 'docs/ y minify: false juntos se deducen de los dos builds reales (cambia la carpeta, no los pesos).'}{' '}
        Empieza con los valores de tu vite.config.js; los cambios de aquí no tocan tu proyecto.
      </p>
    </div>
  )
}

/** Lección 29: a qué archivo llega cada import de main.js */
export function AliasResolver() {
  const vfs = useProjectStore((s) => s.vfs)
  const { aliases, rows } = useMemo(() => aliasRows(vfs), [vfs])
  const broken = rows.some((r) => r.via === 'sin resolver')
  return (
    <div className={styles.visual}>
      <p className={styles.caption}>
        {aliases.length > 0
          ? `Alias en tu vite.config.js: ${aliases.map((a) => `'${a.find}' → ${a.replacement || '(raíz)'}/`).join(', ')}`
          : 'Tu vite.config.js no tiene ningún alias.'}
      </p>
      <table className={styles.urlTable}>
        <caption className={styles.caption}>Los imports de src/js/main.js</caption>
        <thead>
          <tr>
            <th scope="col">Import</th>
            <th scope="col">Cómo se resuelve</th>
            <th scope="col">Archivo</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.spec} data-ok={r.exists}>
              <th scope="row">
                <code>{r.spec}</code>
              </th>
              <td>{r.via}</td>
              <td>
                {r.file ? <code>{r.file}</code> : '—'} {r.exists ? '✓' : '✗'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {broken && (
        <>
          <p className={styles.caption}>Así responde Vite cuando un import con @ no tiene alias:</p>
          <pre tabIndex={0} className={styles.cssOut}>
            {ALIAS_ERRORS.dev.join('\n')}
          </pre>
          <pre tabIndex={0} className={styles.cssOut}>
            {ALIAS_ERRORS.build.join('\n')}
          </pre>
        </>
      )}
      <p className={styles.disclaimer}>
        El alias no cambia el resultado: el build con @ es idéntico, byte a byte, al de las rutas
        relativas (comprobado con Vite 8.4.1).
      </p>
    </div>
  )
}

/** Lecciones 30 y 31: qué .env lee Vite y qué llega al navegador, según el comando y el modo */
export function EnvSandbox() {
  const vfs = useProjectStore((s) => s.vfs)
  const modes = useMemo(() => knownModes(vfs), [vfs])
  const [command, setCommand] = useState<'serve' | 'build'>('serve')
  const [mode, setMode] = useState<string | null>(null)
  const effective = mode ?? (command === 'build' ? 'production' : 'development')
  const v = useMemo(() => envView(vfs, command, effective), [vfs, command, effective])
  const order = [
    'vite',
    'vite build',
    ...modes
      .filter((m) => !/^(development|production)$/.test(m))
      .map((m) => `vite build --mode ${m}`),
  ]
  const current =
    command === 'serve'
      ? 'vite'
      : effective === 'production'
        ? 'vite build'
        : `vite build --mode ${effective}`
  return (
    <div className={styles.visual}>
      <Chips<string>
        legend="Orden"
        value={current}
        options={order}
        onChange={(c) => {
          if (c === 'vite') {
            setCommand('serve')
            setMode(null)
          } else {
            setCommand('build')
            setMode(c.replace(/^vite build( --mode )?/, '') || null)
          }
        }}
      />
      <p>
        command: <code>'{v.command}'</code> · mode: <code>'{v.mode}'</code> · base:{' '}
        <code>'{v.base}'</code>
        {v.configFunction && ' (tu vite.config.js es una función: la base depende del comando)'}
      </p>
      <ul
        className={styles.checkList}
        aria-label="Archivos .env que lee Vite, de menos a más prioridad"
      >
        {v.files.map((f) => (
          <li key={f.file} data-ok={f.exists}>
            <code>{f.file}</code> {f.exists ? '✓ se lee' : '· no existe'}
          </li>
        ))}
      </ul>
      {v.rows.length > 0 ? (
        <table className={styles.urlTable}>
          <caption className={styles.caption}>Variables, con la prioridad ya aplicada</caption>
          <thead>
            <tr>
              <th scope="col">Variable</th>
              <th scope="col">Valor</th>
              <th scope="col">Sale de</th>
              <th scope="col">En el navegador</th>
            </tr>
          </thead>
          <tbody>
            {v.rows.map((r) => (
              <tr key={r.name} data-ok={r.exposed}>
                <th scope="row">
                  <code>{r.name}</code>
                </th>
                <td>
                  <code>{r.value}</code>
                </td>
                <td>
                  <code>{r.file}</code>
                </td>
                <td>
                  {r.exposed ? `import.meta.env.${r.name}` : 'undefined (no empieza por VITE_)'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className={styles.caption}>Todavía no hay variables: crea un archivo .env.</p>
      )}
      <pre tabIndex={0} className={styles.cssOut} aria-label="import.meta.env en el navegador">
        {`import.meta.env = ${JSON.stringify(v.importMetaEnv, null, 2)}`}
      </pre>
      <p className={styles.disclaimer}>
        {command === 'build'
          ? 'En el build, Vite escribe los valores dentro del JS: cualquiera que abra el archivo los ve. Nunca pongas secretos en una variable VITE_.'
          : 'Orden y formato reales de Vite 8.4.1. En dev, Vite añade esta línea al principio de cada módulo que usa import.meta.env.'}
      </p>
    </div>
  )
}

/** Lección 32: qué pasa con fetch('/api/…') sin proxy, con proxy sin API y con API */
export function ProxyFlow() {
  const vfs = useProjectStore((s) => s.vfs)
  const rules = useMemo(() => proxyRules(vfs), [vfs])
  const scenarios = proxyScenarios()
  const [api, setApi] = useState(false)
  const active = rules.length === 0 ? 'sin-proxy' : api ? 'con-api' : 'sin-api'
  return (
    <div className={styles.visual}>
      <p className={styles.caption}>
        {rules.length > 0
          ? `server.proxy en tu vite.config.js: ${rules.map((r) => `${r.prefix} → ${r.target}`).join(', ')}`
          : 'Tu vite.config.js no tiene server.proxy.'}
      </p>
      {rules.length > 0 && (
        <Chips<boolean>
          legend={`¿Hay una API escuchando en ${rules[0]!.target}?`}
          value={api}
          options={[false, true]}
          onChange={setApi}
          label={(v) => (v ? 'Sí' : 'No')}
        />
      )}
      <div className={styles.dupGrid}>
        {scenarios.map((s) => (
          <section
            key={s.id}
            className={styles.lane}
            data-ready={s.status === 200 && s.id === 'con-api'}
            data-active={s.id === active}
            aria-current={s.id === active ? 'true' : undefined}
            aria-label={s.title}
          >
            <p className={styles.laneTitle}>
              {s.title}
              {s.id === active ? ' · tu caso' : ''}
            </p>
            <p>
              <code>{s.request}</code> → <strong>{s.status}</strong>
            </p>
            <p className={styles.caption}>{s.response}</p>
            {s.terminal && (
              <pre tabIndex={0} className={styles.cssOut}>
                {s.terminal.join('\n')}
              </pre>
            )}
            <p className={styles.caption}>{s.explanation}</p>
          </section>
        ))}
      </div>
      <p className={styles.disclaimer}>
        Respuestas reales del servidor de Vite 8.4.1 en el puerto 3000, con una API de prueba en el
        3001. El proxy solo existe en <code>npm run dev</code>: en el build y en GitHub Pages no hay
        servidor de Vite.
      </p>
    </div>
  )
}

/** Lección 32: las pruebas de tu proyecto y, si alguna falla, en qué se diferencian los textos */
export function VitestRun() {
  const vfs = useProjectStore((s) => s.vfs)
  const { run, failures } = useMemo(() => vitestView(vfs), [vfs])
  if (run.empty) {
    return (
      <p className={styles.caption}>
        Aún no hay archivos de prueba. Vitest busca archivos que terminan en .test.js o .spec.js.
      </p>
    )
  }
  if (run.unsupported.length > 0) {
    return (
      <div className={styles.visual}>
        {run.unsupported.map((u) => (
          <p key={u} className={styles.caption}>
            {u}
          </p>
        ))}
      </div>
    )
  }
  return (
    <div className={styles.visual}>
      <ul className={styles.checkList} aria-label="Resultado de cada prueba">
        {run.files.flatMap((f) =>
          f.cases.map((c) => (
            <li key={`${f.path}>${c.name}`} data-ok={c.pass}>
              {c.pass ? '✓' : '×'} {[...c.suites, c.name].join(' › ')}
            </li>
          )),
        )}
      </ul>
      {failures.map(({ name, assertion: a }) => {
        if (typeof a.actual !== 'string' || typeof a.expected !== 'string') {
          return (
            <p key={name} className={styles.caption}>
              {name}: esperaba <code>{String(a.expected)}</code> y recibe{' '}
              <code>{String(a.actual)}</code>.
            </p>
          )
        }
        const [exp, rec] = charDiff(a.expected, a.actual)
        return (
          <figure key={name} className={styles.cssFigure}>
            <figcaption className={styles.caption}>
              {name}: a la vista son iguales; carácter a carácter, no.
            </figcaption>
            {[
              ['Esperado', exp],
              ['Recibido', rec],
            ].map(([label, chars]) => (
              <p key={label as string}>
                <span className={styles.caption}>{label as string}: </span>
                {(chars as ReturnType<typeof charDiff>[0]).map((c, i) => (
                  <code key={i} data-differs={c.differs} title={c.code}>
                    {c.char}
                  </code>
                ))}
              </p>
            ))}
            <p className={styles.caption}>
              ␣ es un espacio normal (U+0020) y ⍽ un espacio duro (U+00A0), el que pone
              Intl.NumberFormat entre el número y el €. Pasa el ratón por cada carácter para ver su
              código.
            </p>
          </figure>
        )
      })}
      <p className={styles.disclaimer}>
        Simulación de Vitest 5.1.2: entiende expect(función(valores)) con toBe, toEqual, toMatch y
        toContain sobre las funciones de utilidades.js. Mensajes comprobados con ejecuciones reales.
      </p>
    </div>
  )
}
