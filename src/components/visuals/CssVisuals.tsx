/**
 * Visuales de la fase 6 (CSS con Vite). Todas leen el proyecto del alumno y usan el
 * motor CSS simulado, que reproduce las salidas reales de Autoprefixer y Lightning CSS.
 */
import { useId, useMemo, useState } from 'react'
import { autoprefix, lightningMinify } from '../../engine/css/css'
import { cssConfig, processCssModule } from '../../engine/css/pipeline'
import { CSS_TARGETS, queryRules, type CssTarget } from '../../engine/css/prefixData'
import { gzipSync, strToU8 } from 'fflate'
import { isDir, readText } from '../../engine/vfs/vfs'
import { useProjectStore } from '../../store/project'
import {
  BROWSERS,
  CSS_FEATURES,
  QUERY_OPTIONS,
  devCss,
  minifiedRule,
  minifyReport,
  ruleBlock,
  supportIn,
} from './cssModels'
import styles from './Visuals.module.css'

/** Muestra un bloque de CSS marcando las líneas con prefijo */
function CssBlock({ css, label, wrap = false }: { css: string; label: string; wrap?: boolean }) {
  return (
    <figure className={styles.cssFigure}>
      <figcaption className={styles.caption}>{label}</figcaption>
      <pre tabIndex={0} className={wrap ? `${styles.cssOut} ${styles.cssWrap}` : styles.cssOut}>
        {css.split('\n').map((line, i) => (
          <span key={i} data-prefixed={/-(webkit|moz|ms)-/.test(line)}>
            {line}
            {'\n'}
          </span>
        ))}
      </pre>
    </figure>
  )
}

function Check({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className={styles.checkItem} data-ok={ok}>
      <span aria-hidden="true">{ok ? '✅' : '⬜'}</span> {children}
    </li>
  )
}

/** Lección 15: las piezas de PostCSS + Autoprefixer y el CSS que sirve Vite */
export function PostcssPipeline() {
  const vfs = useProjectStore((s) => s.vfs)
  const config = useMemo(() => cssConfig(vfs), [vfs])
  const { source, served, error } = useMemo(() => devCss(vfs), [vfs])
  const before = ruleBlock(source, '.menu')
  const after = ruleBlock(served, '.menu')

  return (
    <div className={styles.visual}>
      <ul className={styles.checkList}>
        <Check ok={isDir(vfs, 'node_modules/autoprefixer')}>
          Autoprefixer instalado (<code>npm install -D autoprefixer</code>)
        </Check>
        <Check ok={config.autoprefixer !== 'off'}>
          <code>postcss.config.js</code> con Autoprefixer en la raíz del proyecto
        </Check>
        <Check ok={!error && served.includes('-webkit-')}>
          El CSS que sirve Vite lleva prefijos
        </Check>
      </ul>
      {error ? (
        <div className={styles.verdict} data-ok={false} role="status">
          <span aria-hidden="true">⛔</span>
          <pre tabIndex={0} className={`${styles.cssOut} ${styles.cssWrap}`}>
            {error}
          </pre>
        </div>
      ) : (
        <div className={styles.cssStack}>
          {before && <CssBlock css={before} label="Tu src/css/style.css" />}
          {after && <CssBlock css={after} label="Lo que recibe el navegador en npm run dev" />}
        </div>
      )}
      <p className={styles.disclaimer}>
        Simulado con tu proyecto. Los prefijos son los que pone Autoprefixer 10.7.1 con la consulta
        «{config.query}».
      </p>
    </div>
  )
}

/** Lección 16: sandbox limitado de Browserslist y build.cssTarget */
export function BrowserslistSandbox() {
  const vfs = useProjectStore((s) => s.vfs)
  const project = useMemo(() => cssConfig(vfs), [vfs])
  const [query, setQuery] = useState<string>(
    QUERY_OPTIONS.some((o) => o.query === project.query) ? project.query : 'defaults',
  )
  const [target, setTarget] = useState<CssTarget>('baseline')
  const name = useId()
  const targetName = useId()
  const source = useMemo(() => {
    const css = readText(vfs, 'src/css/style.css') ?? ''
    return ruleBlock(css, '.menu') ?? ''
  }, [vfs])
  const option = QUERY_OPTIONS.find((o) => o.query === query)!
  const dev = autoprefix(source, queryRules(query)!)
  const build = minifiedRule(lightningMinify(source, target), '.menu') ?? ''

  if (!source) return <p className={styles.caption}>No encuentro la regla .menu en style.css.</p>
  return (
    <div className={styles.visual}>
      <fieldset className={styles.chips}>
        <legend className={styles.caption}>Consulta de Browserslist (Autoprefixer):</legend>
        {QUERY_OPTIONS.map((o) => (
          <label key={o.query} className={styles.chip} data-checked={query === o.query}>
            <input
              type="radio"
              name={name}
              checked={query === o.query}
              onChange={() => setQuery(o.query)}
            />
            <code>{o.query}</code>
          </label>
        ))}
      </fieldset>
      <p className={styles.caption}>
        {option.browsers} {option.browsers === 1 ? 'navegador' : 'navegadores'}. {option.note}
      </p>
      <CssBlock css={dev} label="npm run dev (PostCSS + Autoprefixer, sigue a Browserslist)" />
      <fieldset className={styles.chips}>
        <legend className={styles.caption}>
          build.cssTarget en vite.config.js (Lightning CSS):
        </legend>
        {(Object.keys(CSS_TARGETS) as CssTarget[]).map((t) => (
          <label key={t} className={styles.chip} data-checked={target === t}>
            <input
              type="radio"
              name={targetName}
              checked={target === t}
              onChange={() => setTarget(t)}
            />
            <code>{CSS_TARGETS[t].label}</code>
          </label>
        ))}
      </fieldset>
      <CssBlock
        wrap
        css={build}
        label="npm run build (minificado: sigue a build.cssTarget, no a Browserslist)"
      />
      <p className={styles.disclaimer}>
        Sandbox simulado: opciones cerradas con resultados de Autoprefixer 10.7.1 y Vite 8.4.1
        reales. No cambia tu proyecto.
      </p>
    </div>
  )
}

/** Lección 17: el .scss del proyecto y el CSS que genera Sass */
export function SassCompile() {
  const vfs = useProjectStore((s) => s.vfs)
  const path = 'src/css/servicios.scss'
  const scss = readText(vfs, path)
  const result = useMemo(
    () => (scss === undefined ? null : processCssModule(vfs, path)),
    [vfs, scss],
  )
  if (scss === undefined || result === null) {
    return <p className={styles.caption}>No hay {path} en el proyecto.</p>
  }
  const repeated = (scss.match(/#c2410c/gi) ?? []).length
  return (
    <div className={styles.visual}>
      <ul className={styles.checkList}>
        <Check ok={isDir(vfs, 'node_modules/sass-embedded')}>
          Sass instalado (<code>npm install -D sass-embedded</code>)
        </Check>
        <Check ok={/\$[\w-]+\s*:/.test(scss)}>Una variable de Sass para el color</Check>
        <Check ok={repeated === 1}>El color #c2410c escrito una sola vez (ahora: {repeated})</Check>
      </ul>
      <div className={styles.cssStack}>
        <CssBlock css={scss.trimEnd()} label={path} />
        {result.error ? (
          <div className={styles.verdict} data-ok={false} role="status">
            <span aria-hidden="true">⛔</span>
            <pre tabIndex={0} className={`${styles.cssOut} ${styles.cssWrap}`}>
              {result.error}
            </pre>
          </div>
        ) : (
          <CssBlock css={result.css.trimEnd()} label="CSS que genera Sass (npm run dev)" />
        )}
      </div>
      <p className={styles.disclaimer}>
        Simulado: variables, anidamiento, mixins y rgba() como sass-embedded 1.108.
      </p>
    </div>
  )
}

const gz = (s: string) => gzipSync(strToU8(s)).length

/** Lección 18: tamaño antes y después de minificar, con el CSS del proyecto */
export function CssMinify() {
  const vfs = useProjectStore((s) => s.vfs)
  const report = useMemo(() => minifyReport(vfs), [vfs])
  const max = report.sourceBytes || 1
  const rows = [
    { label: 'Tu CSS', bytes: report.sourceBytes },
    { label: 'Minificado', bytes: report.minifiedBytes },
    { label: 'Minificado + gzip', bytes: gz(report.minified) },
  ]
  return (
    <div className={styles.visual}>
      {rows.map((r) => (
        <div key={r.label} className={styles.barRow}>
          <span className={styles.caption}>{r.label}</span>
          <div className={styles.barTrack}>
            <div className={styles.barFill} style={{ width: `${(r.bytes / max) * 100}%` }} />
          </div>
          <span className={styles.barValue}>{r.bytes} bytes</span>
        </div>
      ))}
      <p className={styles.caption}>
        Ahorro al minificar: {Math.round((1 - report.minifiedBytes / max) * 100)} %. Lo que hace
        Lightning CSS con tu hoja:
      </p>
      <ul className={styles.explain}>
        {report.changes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <pre
        tabIndex={0}
        className={`${styles.cssOut} ${styles.cssWrap}`}
        aria-label="CSS minificado"
      >
        {report.minified}
      </pre>
      <p className={styles.disclaimer}>
        Simulado con tu proyecto. Reproduce la minificación de Vite 8.4.1 (Lightning CSS). gzip es
        lo que suele transferir el servidor.
      </p>
    </div>
  )
}

const LEVEL_TEXT = { yes: 'Sí', partial: 'Parcial', no: 'No' } as const

/** Lección 19: qué entiende cada navegador del CSS del proyecto y qué hace el build */
export function SupportsCheck() {
  const vfs = useProjectStore((s) => s.vfs)
  const [browserId, setBrowserId] = useState<string>(BROWSERS[2].id)
  const name = useId()
  const { source } = useMemo(() => devCss(vfs), [vfs])
  const found = CSS_FEATURES.filter((f) => f.test(source))
  const browser = BROWSERS.find((b) => b.id === browserId)!
  return (
    <div className={styles.visual}>
      <fieldset className={styles.chips}>
        <legend className={styles.caption}>
          Navegador (los tres primeros son los objetivos por defecto del build):
        </legend>
        {BROWSERS.map((b) => (
          <label key={b.id} className={styles.chip} data-checked={browserId === b.id}>
            <input
              type="radio"
              name={name}
              checked={browserId === b.id}
              onChange={() => setBrowserId(b.id)}
            />
            {b.label}
          </label>
        ))}
      </fieldset>
      {found.length === 0 ? (
        <p className={styles.caption}>Tu CSS no usa ninguna de las características comprobadas.</p>
      ) : (
        <ul
          className={styles.supportList}
          aria-label={`Compatibilidad de tu CSS con ${browser.label}`}
        >
          {found.map((f) => {
            const s = supportIn(f, browser)
            return (
              <li key={f.id} data-support={s.level}>
                <p>
                  <strong>{f.label}</strong> · {browser.label}:{' '}
                  <span className={styles.supportLevel}>
                    {LEVEL_TEXT[s.level]}
                    {s.note ? ` (${s.note})` : ''}
                  </span>
                </p>
                <p className={styles.caption}>npm run build: {f.build}</p>
              </li>
            )
          })}
        </ul>
      )}
      <p className={styles.disclaimer}>
        Soporte según caniuse-lite 1.0.30001830 (5 dic 2026). Simulado con tu proyecto.
      </p>
    </div>
  )
}
