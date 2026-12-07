/**
 * Visuales de la fase 8 (imágenes). Los pesos salen del build simulado, que usa medidas
 * reales de sharp para las imágenes del curso, y las fotos son archivos reales de la app.
 */
import { useId, useMemo, useState } from 'react'
import { PORTADA_WEBP_WIDTHS } from '../../content/imageData'
import { formatKb } from '../../engine/simulator/build'
import { useProjectStore } from '../../store/project'
import {
  COMPARE_QUALITIES,
  formatSample,
  imageDestinations,
  optimizerScenarios,
  pickCandidate,
  slotWidth,
  type CompareFormat,
  type ImageWay,
} from './imageModels'
import styles from './Visuals.module.css'

const kB = (n: number) => `${formatKb(n)} kB`
const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`

const WAY_TEXT: Record<ImageWay, string> = {
  import: 'import en JS',
  'new-url': 'new URL(…, import.meta.url)',
  query: 'import con consulta (?…)',
  html: 'enlazada en index.html',
  css: 'url() en CSS',
  public: 'carpeta public/',
  unused: 'nadie la usa',
}

/** Lección 24: dónde acaba cada imagen del proyecto al construir */
export function ImageSources() {
  const vfs = useProjectStore((s) => s.vfs)
  const { rows, build } = useMemo(() => imageDestinations(vfs), [vfs])
  if (!build.ok) return <p className={styles.caption}>El build falla: revisa la terminal.</p>
  return (
    <div className={styles.visual}>
      <ul className={styles.imageRows} aria-label="Imágenes del proyecto y su destino en dist/">
        {rows.map((r) => (
          <li key={r.path}>
            <p>
              <code>{r.path}</code> <span className={styles.caption}>· {kB(r.bytes)}</span>
            </p>
            <p className={styles.caption}>{r.ways.map((w) => WAY_TEXT[w]).join(' · ')}</p>
            <p>
              <span aria-hidden="true">→ </span>
              {r.dist.length > 0 ? (
                r.dist.map((d) => (
                  <span key={d.path} className={styles.distName}>
                    <code>{d.path}</code>{' '}
                    <span className={styles.caption}>
                      ({kB(d.bytes)}
                      {r.hashed ? ', con hash' : ', mismo nombre'})
                    </span>
                  </span>
                ))
              ) : r.inlined ? (
                <span>incrustada en el código como data: (pesa menos de 4 KiB)</span>
              ) : (
                <span>no se copia a dist/</span>
              )}
            </p>
          </li>
        ))}
      </ul>
      <p className={styles.disclaimer}>
        Simulado con tu proyecto: npm run build con la base de tu vite.config.js. Los nombres con
        hash cambian cuando cambia el contenido.
      </p>
    </div>
  )
}

/** Lección 25: el mismo proyecto sin plugin, con el plugin por defecto y con calidad 75 */
export function ImageOptimizer() {
  const vfs = useProjectStore((s) => s.vfs)
  const scenarios = useMemo(() => optimizerScenarios(vfs), [vfs])
  const [selected, setSelected] = useState<string>(
    () => scenarios.find((s) => s.current)?.id ?? 'none',
  )
  const name = useId()
  const s = scenarios.find((x) => x.id === selected) ?? scenarios[0]!
  const max = Math.max(...scenarios.map((x) => x.total))
  return (
    <div className={styles.visual}>
      <p className={styles.caption}>Peso total de las imágenes en dist/:</p>
      {scenarios.map((x) => (
        <div key={x.id} className={`${styles.barRow} ${styles.barWide}`}>
          <span className={styles.caption}>
            {x.label}
            {x.current ? ' (tu proyecto)' : ''}
          </span>
          <div className={styles.barTrack}>
            <div
              className={styles.barFill}
              data-tone={x.id === 'none' ? 'bundle' : 'vite'}
              style={{ width: `${(x.total / max) * 100}%` }}
            />
          </div>
          <span className={styles.barValue}>{kB(x.total)}</span>
        </div>
      ))}
      <fieldset className={styles.chips}>
        <legend className={styles.caption}>Ver la salida de:</legend>
        {scenarios.map((x) => (
          <label key={x.id} className={styles.chip} data-checked={selected === x.id}>
            <input
              type="radio"
              name={name}
              checked={selected === x.id}
              onChange={() => setSelected(x.id)}
            />
            {x.label}
          </label>
        ))}
      </fieldset>
      <pre
        tabIndex={0}
        className={styles.cssOut}
        aria-label="Lo que escribe el plugin en la terminal"
      >
        {s.log.length > 0
          ? s.log.join('\n').trim()
          : 'Sin plugin, Vite copia las imágenes tal cual: no escribe nada más.'}
      </pre>
      <p className={styles.disclaimer}>
        Salidas reales de vite-plugin-image-optimizer 2.0.3 con sharp 0.35.6 para las imágenes del
        curso. «skipped» significa que la versión optimizada pesaba más y el plugin dejó la
        original.
      </p>
    </div>
  )
}

const FORMATS: CompareFormat[] = ['jpg', 'webp', 'avif']

/** Lección 26: el mismo recorte en JPEG, WebP y AVIF con varias calidades */
export function FormatCompare() {
  const [quality, setQuality] = useState<number>(75)
  const [format, setFormat] = useState<CompareFormat>('webp')
  const id = useId()
  const name = useId()
  const index = COMPARE_QUALITIES.indexOf(quality as (typeof COMPARE_QUALITIES)[number])
  const sample = formatSample(format, quality)
  const max = Math.max(...FORMATS.map((f) => formatSample(f, quality).fullBytes))
  return (
    <div className={styles.visual}>
      <label htmlFor={id} className={styles.sliderLabel}>
        Calidad: <strong>{quality}</strong>
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={COMPARE_QUALITIES.length - 1}
        step={1}
        value={index}
        aria-valuetext={String(quality)}
        onChange={(e) => setQuality(COMPARE_QUALITIES[Number(e.target.value)]!)}
        className={styles.slider}
      />
      <fieldset className={styles.chips}>
        <legend className={styles.caption}>Formato de la imagen:</legend>
        {FORMATS.map((f) => (
          <label key={f} className={styles.chip} data-checked={format === f}>
            <input type="radio" name={name} checked={format === f} onChange={() => setFormat(f)} />
            {f.toUpperCase()}
          </label>
        ))}
      </fieldset>
      <figure className={styles.photo}>
        <img
          src={asset(sample.src)}
          width={480}
          height={270}
          alt={`Recorte de la portada en ${format.toUpperCase()} con calidad ${quality}`}
        />
        <figcaption className={styles.caption}>
          Recorte a tamaño real: {sample.cropBytes} bytes
        </figcaption>
      </figure>
      <p className={styles.caption}>La portada entera (1600 × 900) con calidad {quality}:</p>
      {FORMATS.map((f) => {
        const bytes = formatSample(f, quality).fullBytes
        return (
          <div key={f} className={`${styles.barRow} ${styles.barWide}`}>
            <span className={styles.caption}>{f.toUpperCase()}</span>
            <div className={styles.barTrack}>
              <div
                className={styles.barFill}
                data-tone={f === format ? 'vite' : 'bundle'}
                style={{ width: `${(bytes / max) * 100}%` }}
              />
            </div>
            <span className={styles.barValue}>{kB(bytes)}</span>
          </div>
        )
      })}
      <p className={styles.disclaimer}>
        Imágenes y pesos reales generados con sharp 0.35.6. La escala de calidad no es la misma en
        cada formato: compara a la vista, no por el número. Las calidades por defecto son 80 en JPEG
        y WebP y 50 en AVIF.
      </p>
    </div>
  )
}

const CANDIDATES = Object.entries(PORTADA_WEBP_WIDTHS).map(([w, bytes]) => ({
  width: Number(w),
  bytes,
}))

/** Lección 27: qué archivo del srcset descarga el navegador según la pantalla */
export function SrcsetPicker() {
  const [viewport, setViewport] = useState(390)
  const [dpr, setDpr] = useState(2)
  const id = useId()
  const name = useId()
  const { needed, chosen } = pickCandidate(CANDIDATES, viewport, dpr)
  const biggest = CANDIDATES.at(-1)!
  return (
    <div className={styles.visual}>
      <label htmlFor={id} className={styles.sliderLabel}>
        Ancho de la ventana: <strong>{viewport} px</strong>
      </label>
      <input
        id={id}
        type="range"
        min={320}
        max={1600}
        step={10}
        value={viewport}
        onChange={(e) => setViewport(Number(e.target.value))}
        className={styles.slider}
      />
      <fieldset className={styles.chips}>
        <legend className={styles.caption}>Densidad de píxeles de la pantalla:</legend>
        {[1, 2, 3].map((d) => (
          <label key={d} className={styles.chip} data-checked={dpr === d}>
            <input type="radio" name={name} checked={dpr === d} onChange={() => setDpr(d)} />
            {d}x
          </label>
        ))}
      </fieldset>
      <p aria-live="polite">
        La imagen ocupa {slotWidth(viewport)} px de ancho × {dpr} = <strong>{needed} px</strong>{' '}
        necesarios → descarga <code>portada-….webp {chosen.width}w</code> ({kB(chosen.bytes)})
      </p>
      {CANDIDATES.map((c) => (
        <div key={c.width} className={`${styles.barRow} ${styles.barWide}`}>
          <span className={styles.caption}>{c.width}w</span>
          <div className={styles.barTrack}>
            <div
              className={styles.barFill}
              data-tone={c === chosen ? 'vite' : 'bundle'}
              style={{ width: `${(c.bytes / biggest.bytes) * 100}%` }}
            />
          </div>
          <span className={styles.barValue}>{kB(c.bytes)}</span>
        </div>
      ))}
      <p className={styles.caption}>
        Sin srcset, todas las pantallas descargarían la de 1600 px ({kB(biggest.bytes)}).
      </p>
      <p className={styles.disclaimer}>
        Pesos reales de vite-imagetools 12.0.2. Modelo simplificado de la elección: el navegador
        también puede tener en cuenta lo que ya tiene en caché o la velocidad de la conexión.
      </p>
    </div>
  )
}
