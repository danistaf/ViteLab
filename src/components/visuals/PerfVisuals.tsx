/**
 * Visuales de la fase 14 (rendimiento). Leen el proyecto del alumno; las cabeceras de GitHub
 * Pages y las notas de Lighthouse son capturas reales (src/content/perfFiles.ts,
 * src/engine/perf/cache.ts).
 */
import { useEffect, useMemo, useState } from 'react'
import { LIGHTHOUSE_VERSION, type LighthouseRun } from '../../content/perfFiles'
import {
  CONTRAST_MIN,
  CWV_THRESHOLDS,
  cwvRating,
  lighthouseView,
} from '../../engine/perf/lighthouse'
import { PAGES_MAX_AGE, transferred } from '../../engine/perf/cache'
import { useProjectStore } from '../../store/project'
import { cacheModel, compressionModel, type SizeCell } from './perfModels'
import styles from './Visuals.module.css'

const kb = (bytes: number) => `${(bytes / 1000).toFixed(2)} kB`
const pct = (part: number, whole: number) => `${Math.round((1 - part / whole) * 100)} %`
const short = (path: string) => path.replace(/^dist\//, '')

function Size({ cell, bytes }: { cell: SizeCell | null; bytes: number }) {
  if (!cell) return <td>—</td>
  if (cell.bytes >= bytes) return <td title="No se escribe: no es más pequeño">no compensa</td>
  return (
    <td data-source={cell.source}>
      {kb(cell.bytes)} <small>(−{pct(cell.bytes, bytes)})</small>
      {cell.approximate && <small> ≈</small>}
    </td>
  )
}

/** Lección 51: original, gzip y Brotli de cada archivo de texto de dist/ */
export function CompressionSizes() {
  const vfs = useProjectStore((s) => s.vfs)
  const model = useMemo(() => compressionModel(vfs), [vfs])
  const anyApprox = model.rows.some((r) => r.gzip?.approximate || r.brotli?.approximate)
  return (
    <div className={styles.visual}>
      {!model.hasDist ? (
        <p className={styles.caption}>Haz npm run build para ver los archivos de dist/.</p>
      ) : (
        <>
          <p className={styles.status}>
            {model.files > 0
              ? `En dist/ hay ${model.files} archivos comprimidos (.gz y .br): sus pesos son los de los archivos.`
              : model.plugin
                ? 'compression() está en vite.config.js, pero dist/ es de un build anterior: vuelve a hacer npm run build.'
                : 'En dist/ no hay ningún archivo comprimido: las columnas en cursiva son lo que pesarían.'}
          </p>
          <table className={styles.urlTable} aria-label="Peso de los archivos de texto de dist/">
            <thead>
              <tr>
                <th>Archivo</th>
                <th>Original</th>
                <th>gzip</th>
                <th>Brotli</th>
              </tr>
            </thead>
            <tbody>
              {model.rows.map((r) => (
                <tr key={r.path}>
                  <td>
                    <code>{short(r.path)}</code>
                  </td>
                  <td>{kb(r.bytes)}</td>
                  <Size cell={r.gzip} bytes={r.bytes} />
                  <Size cell={r.brotli} bytes={r.bytes} />
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <ul className={styles.checkList} aria-label="Quién comprime al servir">
        <li>
          <strong>GitHub Pages</strong>: comprime con gzip en cada respuesta (Content-Encoding:
          gzip). Si el navegador solo acepta Brotli, responde sin comprimir. No usa los .gz ni los
          .br de dist/.
        </li>
        <li>
          <strong>vite preview</strong>: responde sin comprimir. Sirve para comprobar el build, no
          para medir pesos de red.
        </li>
        <li>
          <strong>Un servidor propio</strong> (nginx con gzip_static, por ejemplo) puede enviar
          directamente el .gz o el .br que ya está en dist/, sin comprimir en cada petición.
        </li>
      </ul>
      <p className={styles.disclaimer}>
        Cabeceras reales de GitHub Pages y de vite preview (7 dic 2026). Pesos de gzip (nivel 9) y
        Brotli (calidad 11) medidos con el compresor real para los archivos del curso
        {anyApprox ? '; los marcados con ≈ son una estimación' : ''}.
      </p>
    </div>
  )
}

const RESULT_TEXT = {
  download: '200 · se descarga',
  cache: 'caché · sin petición',
  revalidate: '304 · sigue valiendo',
} as const

/** Lección 52: cuatro visitas con las cabeceras reales de GitHub Pages */
export function CacheVisits() {
  const vfs = useProjectStore((s) => s.vfs)
  const scenarios = useMemo(() => cacheModel(vfs), [vfs])
  const [selected, setSelected] = useState(0)
  if (!scenarios) {
    return (
      <div className={styles.visual}>
        <p className={styles.caption}>El proyecto no se puede construir ahora mismo.</p>
      </div>
    )
  }
  const scenario = scenarios[Math.min(selected, scenarios.length - 1)]!
  const bytes = transferred(scenario.requests)
  return (
    <div className={styles.visual}>
      <fieldset className={styles.chips}>
        <legend className={styles.chipNote}>
          GitHub Pages: Cache-Control: max-age={PAGES_MAX_AGE} (10 minutos) para todo
        </legend>
        {scenarios.map((s, i) => (
          <label key={s.id} className={styles.chip} data-checked={i === selected}>
            <input
              type="radio"
              name="visita"
              checked={i === selected}
              onChange={() => setSelected(i)}
            />
            {s.label}
          </label>
        ))}
      </fieldset>
      <table className={styles.urlTable} aria-label={scenario.label}>
        <thead>
          <tr>
            <th>Archivo</th>
            <th>Nombre</th>
            <th>Resultado</th>
          </tr>
        </thead>
        <tbody>
          {scenario.requests.map((r) => (
            <tr key={r.path}>
              <td>
                <code>{short(r.path)}</code>
                {scenario.renamed.includes(r.path) && <small> (nombre nuevo)</small>}
              </td>
              <td>{r.hashed ? 'con hash' : 'fijo'}</td>
              <td data-ok={r.result !== 'download' ? true : undefined}>{RESULT_TEXT[r.result]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.status} aria-live="polite">
        {bytes > 0
          ? `Se descargan ${kb(bytes)} (sin comprimir).`
          : 'No se descarga ningún archivo entero.'}{' '}
        {scenario.id === 'deploy' &&
          'El CSS cambia de nombre y, con él, los JS que lo importan; el HTML enlaza los nombres nuevos.'}
      </p>
      <p className={styles.disclaimer}>
        Archivos que pide index.html (la imagen de portada, que añade main.js, aparte). Reglas de
        las cabeceras reales de GitHub Pages; los builds son los del motor del curso con tu
        proyecto.
      </p>
    </div>
  )
}

const CATEGORY_LABEL: Record<string, string> = {
  performance: 'Performance',
  accessibility: 'Accessibility',
  'best-practices': 'Best Practices',
  seo: 'SEO',
  'agentic-browsing': 'Agentic Browsing',
}

const AUDIT_TEXT: Record<string, string> = {
  'meta-description': 'SEO · Document does not have a meta description',
  'color-contrast':
    'Accessibility · Background and foreground colors do not have a sufficient contrast ratio',
  'unsized-images': 'Performance · Image elements do not have explicit width and height',
  'cumulative-layout-shift': 'Performance · Cumulative Layout Shift',
  'lcp-discovery-insight': 'Performance · LCP request discovery',
  'render-blocking-insight': 'Performance · Render-blocking requests (insight)',
  'network-dependency-tree-insight': 'Performance · Network dependency tree (insight)',
  'max-potential-fid': 'Performance · Max Potential First Input Delay',
}

function Scores({ run }: { run: LighthouseRun }) {
  return (
    <ul className={`${styles.checkList} ${styles.statusList}`} aria-label="Puntuaciones">
      {Object.entries(run.scores).map(([id, score]) => (
        <li key={id} data-ok={score >= 90}>
          <strong>{score}</strong> {CATEGORY_LABEL[id] ?? id}
        </li>
      ))}
    </ul>
  )
}

/** Lección 53: informe de Lighthouse del proyecto (mediciones reales del curso) */
export function LighthouseReport() {
  const vfs = useProjectStore((s) => s.vfs)
  const view = useMemo(() => lighthouseView(vfs), [vfs])
  const [device, setDevice] = useState<'mobile' | 'desktop'>('mobile')
  const run = view[device]
  const c = view.checks
  return (
    <div className={styles.visual}>
      <fieldset className={styles.chips}>
        <legend className={styles.chipNote}>Lighthouse {LIGHTHOUSE_VERSION}</legend>
        {(['mobile', 'desktop'] as const).map((d) => (
          <label key={d} className={styles.chip} data-checked={device === d}>
            <input
              type="radio"
              name="dispositivo"
              checked={device === d}
              onChange={() => setDevice(d)}
            />
            {d === 'mobile' ? 'Móvil' : 'Escritorio'}
          </label>
        ))}
      </fieldset>
      <Scores run={run} />
      <p className={styles.status}>
        FCP {run.metrics.fcp.value} · LCP {run.metrics.lcp.value} · TBT {run.metrics.tbt.value} ·
        CLS {run.metrics.cls.value} · Speed Index {run.metrics.si.value}
      </p>
      <ul
        className={`${styles.checkList} ${styles.statusList}`}
        aria-label="Comprobaciones en tu proyecto"
      >
        <li data-ok={c.missingDescription.length === 0}>
          meta description:{' '}
          {c.missingDescription.length === 0
            ? 'en todas las páginas'
            : `falta en ${c.missingDescription.join(' y ')}`}
        </li>
        {c.contrast && (
          <li data-ok={c.contrastOk}>
            Contraste del menú: texto {c.contrast.foreground} sobre {c.contrast.background} ={' '}
            {c.contrast.ratio.toFixed(2)}:1 (mínimo {CONTRAST_MIN}:1)
          </li>
        )}
      </ul>
      <details>
        <summary>Auditorías que no pasan ({run.failing.length})</summary>
        <ul className={`${styles.checkList} ${styles.statusList}`}>
          {run.failing.map((id) => (
            <li key={id} data-ok={false}>
              {AUDIT_TEXT[id] ?? id}
            </li>
          ))}
        </ul>
      </details>
      <p className={styles.disclaimer}>
        {view.run
          ? `Medición real de Lighthouse ${LIGHTHOUSE_VERSION} con el proyecto del curso con estas mismas correcciones (vite preview en localhost, 7 dic 2026). Las comprobaciones de arriba se calculan con tu código.`
          : `Estimación: tu proyecto no coincide con ningún estado medido. Accessibility y SEO salen de las comprobaciones de tu código; lo demás es la última medición real (Lighthouse ${LIGHTHOUSE_VERSION}).`}
      </p>
    </div>
  )
}

/** Lección 54: Core Web Vitals, umbrales, valores de laboratorio y el salto de la portada */
export function WebVitals() {
  const vfs = useProjectStore((s) => s.vfs)
  const view = useMemo(() => lighthouseView(vfs), [vfs])
  const run = view.mobile
  const c = view.checks
  const sized = c.unsized.length === 0
  const [loaded, setLoaded] = useState(true)
  useEffect(() => {
    if (loaded) return
    const t = setTimeout(() => setLoaded(true), 1200)
    return () => clearTimeout(t)
  }, [loaded])
  const lcp = parseFloat(run.metrics.lcp.value)
  const cls = parseFloat(run.metrics.cls.value)
  const rows = [
    {
      id: 'LCP',
      what: 'carga: lo principal ya se ve',
      value: run.metrics.lcp.value,
      rating: cwvRating('lcp', lcp),
      threshold: `≤ ${CWV_THRESHOLDS.lcp.good} s`,
    },
    {
      id: 'INP',
      what: 'respuesta a clics y toques',
      value: `sin dato (TBT ${run.metrics.tbt.value})`,
      rating: null,
      threshold: `≤ ${CWV_THRESHOLDS.inp.good} ms`,
    },
    {
      id: 'CLS',
      what: 'estabilidad: nada se mueve',
      value: run.metrics.cls.value,
      rating: cwvRating('cls', cls),
      threshold: `≤ ${CWV_THRESHOLDS.cls.good}`,
    },
  ]
  const label = { good: 'bueno', 'needs-improvement': 'a mejorar', poor: 'malo' } as const
  return (
    <div className={styles.visual}>
      <table className={styles.urlTable} aria-label="Core Web Vitals del proyecto">
        <thead>
          <tr>
            <th>Métrica</th>
            <th>Mide</th>
            <th>Bueno</th>
            <th>Laboratorio (móvil)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>
                <strong>{r.id}</strong>
              </td>
              <td>{r.what}</td>
              <td>{r.threshold}</td>
              <td data-ok={r.rating === null ? undefined : r.rating === 'good'}>
                {r.value}
                {r.rating && ` · ${label[r.rating]}`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {view.repeats.length > 0 && (
        <p className={styles.status}>
          Otra ejecución real con el mismo código dio CLS {view.repeats[0]!.metrics.cls.value}: en
          localhost la imagen llega tan rápido que el salto a veces no se ve.
        </p>
      )}
      <div className={styles.split}>
        <div className={styles.clsMock} aria-label="Cómo carga la portada" role="img">
          {(loaded || sized) && (
            <div className={styles.clsImage} data-loaded={loaded}>
              {loaded ? 'portada' : 'hueco reservado'}
            </div>
          )}
          <div className={styles.clsText} data-moving={!sized && loaded}>
            ¡Hola, visitante!
          </div>
        </div>
        <div>
          <button type="button" className="btn" onClick={() => setLoaded(false)}>
            Recargar la página
          </button>
          <p className={styles.caption}>
            {sized
              ? 'Con width y height, el hueco de la imagen está reservado desde el principio: el texto no se mueve.'
              : 'Sin width ni height, el texto aparece arriba y salta cuando llega la imagen. Eso suma CLS.'}
          </p>
        </div>
      </div>
      <ul
        className={`${styles.checkList} ${styles.statusList}`}
        aria-label="Comprobaciones en tu proyecto"
      >
        <li data-ok={sized}>
          {sized
            ? 'Todas las <img> tienen width y height'
            : `Sin width o height: ${c.unsized.map((t) => `${t.file} (línea ${t.line})`).join(', ')}`}
        </li>
        <li data-ok={c.lcpPriority}>
          {c.lcp
            ? c.lcpPriority
              ? 'La portada (elemento LCP) lleva fetchpriority="high"'
              : 'La portada (elemento LCP) no lleva fetchpriority="high"'
            : 'No se encuentra la imagen de portada'}
        </li>
        <li data-ok={false}>
          La portada no está en el HTML inicial: la escribe main.js, y Lighthouse sigue avisando
          («Request is discoverable in initial document»).
        </li>
      </ul>
      <p className={styles.disclaimer}>
        Umbrales de web.dev (percentil 75 de visitas reales). Valores de laboratorio: Lighthouse{' '}
        {LIGHTHOUSE_VERSION} real con el proyecto del curso
        {view.run ? '' : ' (estado más parecido: tu proyecto no coincide con ninguno medido)'}. La
        animación es un esquema, no una medición.
      </p>
    </div>
  )
}
