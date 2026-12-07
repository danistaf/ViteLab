/**
 * Visuales de la fase 12 (includes y varias páginas). Todas leen el proyecto del alumno:
 * cambian en cuanto cambia un archivo.
 */
import { useId, useMemo, useState } from 'react'
import { useProjectStore } from '../../store/project'
import {
  includesView,
  loadCalls,
  navByPage,
  pageDuplication,
  pagesBuild,
  projectPages,
  urlTable,
} from './pageModels'
import styles from './Visuals.module.css'

/** Selector de página (chips) */
function PagePicker({
  pages,
  value,
  onChange,
}: {
  pages: string[]
  value: string
  onChange: (p: string) => void
}) {
  const name = useId()
  if (pages.length < 2) return null
  return (
    <fieldset className={styles.chips}>
      <legend className={styles.caption}>Página:</legend>
      {pages.map((p) => (
        <label key={p} className={styles.chip} data-checked={value === p}>
          <input type="radio" name={name} checked={value === p} onChange={() => onChange(p)} />
          {p}
        </label>
      ))}
    </fieldset>
  )
}

function usePage(pages: string[], preferred = 'index.html'): [string, (p: string) => void] {
  const [chosen, setChosen] = useState<string | null>(null)
  const fallback = pages.includes(preferred) ? preferred : (pages[0] ?? 'index.html')
  return [chosen && pages.includes(chosen) ? chosen : fallback, setChosen]
}

/** Lección 40: las líneas que se repiten en todas las páginas */
export function PageDuplication() {
  const vfs = useProjectStore((s) => s.vfs)
  const { pages } = useMemo(() => pageDuplication(vfs), [vfs])
  if (pages.length < 2) {
    return (
      <p className={styles.caption}>
        Tu proyecto tiene una sola página. Crea servicios.html para ver lo que se repite.
      </p>
    )
  }
  return (
    <div className={styles.visual}>
      <div className={styles.dupGrid}>
        {pages.map((p) => (
          <section key={p.path} aria-label={p.path}>
            <p className={styles.caption}>
              <code>{p.path}</code> · {p.repeated} de {p.lines.length} líneas repetidas
            </p>
            <pre tabIndex={0} className={styles.cssOut}>
              {p.lines.map((l, i) => (
                <span key={i} data-prefixed={l.repeated} className={styles.codeLine}>
                  {l.text}
                </span>
              ))}
            </pre>
          </section>
        ))}
      </div>
      <p className={styles.disclaimer}>
        Resaltadas: líneas que están, iguales, en todas las páginas. Si cambias una (el menú, por
        ejemplo), tienes que cambiarla en cada archivo.
      </p>
    </div>
  )
}

/** Lección 41: la página escrita con <load /> y lo que recibe el navegador */
export function HtmlIncludes() {
  const vfs = useProjectStore((s) => s.vfs)
  const pages = useMemo(() => projectPages(vfs), [vfs])
  const [page, setPage] = usePage(pages)
  const view = useMemo(() => includesView(vfs, page), [vfs, page])
  return (
    <div className={styles.visual}>
      <PagePicker pages={pages} value={page} onChange={setPage} />
      <div className={styles.dupGrid}>
        <section aria-label="Lo que escribes">
          <p className={styles.caption}>
            Lo que escribes: <code>{page}</code>
          </p>
          <pre tabIndex={0} className={styles.cssOut}>
            {view.source.split('\n').map((l, i) => (
              <span key={i} data-prefixed={/<load\b/.test(l)} className={styles.codeLine}>
                {l}
              </span>
            ))}
          </pre>
        </section>
        <section aria-label="Lo que recibe el navegador">
          <p className={styles.caption}>Lo que recibe el navegador (npm run dev):</p>
          {view.error ? (
            <p className={styles.verdict}>
              <span aria-hidden="true">✗</span> Error 500: {view.error}
            </p>
          ) : (
            <pre tabIndex={0} className={styles.cssOut}>
              {view.served}
            </pre>
          )}
        </section>
      </div>
      <p className={styles.caption} aria-live="polite">
        {view.active
          ? view.partials.length > 0
            ? `vite-plugin-html-inject ha sustituido ${view.partials.join(', ')}.`
            : 'El plugin está activo, pero esta página no tiene ningún <load />.'
          : 'Sin vite-plugin-html-inject en vite.config.js, <load /> llega tal cual: el navegador no lo entiende y no muestra nada.'}
      </p>
    </div>
  )
}

/** Lección 42: cada componente (<load /> con argumentos) y su resultado */
export function ComponentArgs() {
  const vfs = useProjectStore((s) => s.vfs)
  const pages = useMemo(() => projectPages(vfs), [vfs])
  const [page, setPage] = usePage(pages, 'servicios.html')
  const calls = useMemo(() => loadCalls(vfs, page), [vfs, page])
  return (
    <div className={styles.visual}>
      <PagePicker pages={pages} value={page} onChange={setPage} />
      {calls.length === 0 ? (
        <p className={styles.caption}>Esta página no usa ningún &lt;load /&gt;.</p>
      ) : (
        <ol className={styles.imageRows} aria-label="Includes de la página">
          {calls.map((c, i) => (
            <li key={i}>
              <p>
                <code>{c.src}</code>
                {c.args.length > 0 && (
                  <span className={styles.caption}>
                    {' '}
                    · {c.args.map(([n, v]) => `${n} = «${v}»`).join(' · ')}
                  </span>
                )}
              </p>
              {c.error ? (
                <p className={styles.caption}>✗ {c.error}</p>
              ) : (
                <pre tabIndex={0} className={styles.cssOut}>
                  {c.output.trim()}
                </pre>
              )}
            </li>
          ))}
        </ol>
      )}
      <p className={styles.disclaimer}>
        Cada atributo de &lt;load /&gt; cambia su {'{=$nombre}'} en el archivo incluido. Un{' '}
        {'{=$nombre}'} sin valor se queda tal cual, salvo que configures replace.undefined.
      </p>
    </div>
  )
}

const LOAD_TEXT = {
  script: 'JS de la página',
  modulepreload: 'JS común (precargado)',
  stylesheet: 'CSS',
} as const

/** Lección 43: qué páginas construye vite build y qué descarga el navegador al cambiar de página */
export function PagesBuild() {
  const vfs = useProjectStore((s) => s.vfs)
  const result = useMemo(() => pagesBuild(vfs), [vfs])
  if (!result.ok) return <p className={styles.caption}>El build falla: {result.error}</p>
  const short = (f: string) => f.split('/').pop()
  return (
    <div className={styles.visual}>
      <ul className={styles.imageRows} aria-label="Páginas del proyecto tras npm run build">
        {result.pages.map((p) => (
          <li key={p.path}>
            <p>
              <code>{p.path}</code> <span aria-hidden="true">→ </span>
              {p.dist ? (
                <code>{p.dist}</code>
              ) : (
                <strong>no está en dist/ (no figura en input)</strong>
              )}
            </p>
            {p.loads.length > 0 && (
              <p className={styles.caption}>
                Carga: {p.loads.map((l) => `${short(l.file)} (${LOAD_TEXT[l.kind]})`).join(' · ')}
              </p>
            )}
          </li>
        ))}
      </ul>
      {result.navigation && (
        <p aria-live="polite">
          De <code>{result.navigation.from}</code> a <code>{result.navigation.to}</code>, el
          navegador descarga {result.navigation.download.map(short).join(', ')}
          {result.navigation.cached.length > 0 &&
            ` y reutiliza de la caché ${result.navigation.cached.map(short).join(', ')}`}
          .
        </p>
      )}
      <p className={styles.disclaimer}>
        Simulado con tu proyecto: npm run build con tu vite.config.js. Es una multipágina (MPA):
        cada página es un HTML propio. En una SPA habría un solo HTML y el JS cambiaría el
        contenido.
      </p>
    </div>
  )
}

const PAGES_TEXT = { 200: '200', 301: '301', 404: '404' } as const

/** Lección 44: qué responde cada URL en vite preview y en GitHub Pages */
export function FriendlyUrls() {
  const vfs = useProjectStore((s) => s.vfs)
  const rows = useMemo(() => urlTable(vfs), [vfs])
  if (!rows) return <p className={styles.caption}>El build falla: revisa la terminal.</p>
  return (
    <div className={styles.visual}>
      <table className={styles.urlTable}>
        <caption className={styles.caption}>Con el dist/ que genera tu proyecto</caption>
        <thead>
          <tr>
            <th scope="col">URL</th>
            <th scope="col">npm run preview</th>
            <th scope="col">GitHub Pages</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.url}>
              <th scope="row">
                <code>{r.url}</code>
              </th>
              <td data-ok={!r.preview.fallback}>
                {r.preview.fallback ? 'index.html (no la encuentra)' : r.preview.file}
              </td>
              <td data-ok={r.pages.status !== 404}>
                {PAGES_TEXT[r.pages.status]}{' '}
                {r.pages.status === 404
                  ? r.pages.file
                    ? '· tu 404.html'
                    : '· no encontrada'
                  : `· ${r.pages.file}`}
                {r.pages.note && <span className={styles.caption}> ({r.pages.note})</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.disclaimer}>
        vite preview: medido con Vite 8.4.1. GitHub Pages solo entrega archivos: no admite reglas
        para reescribir URL. La redirección a la barra final y las URL sin .html son su
        comportamiento habitual, pero no están documentados: no dependas de ellos.
      </p>
    </div>
  )
}

/** Lección 45: el menú de cada página y el enlace marcado como actual */
export function NavCurrent() {
  const vfs = useProjectStore((s) => s.vfs)
  const navs = useMemo(() => navByPage(vfs), [vfs])
  return (
    <div className={styles.visual}>
      {navs.map(({ page, links }) => {
        const current = links.filter((l) => l.current === 'page')
        const broken = links.filter((l) => l.current?.includes('{=$'))
        return (
          <section key={page} className={styles.lane} aria-label={`Menú de ${page}`}>
            <p className={styles.laneTitle}>
              <code>{page}</code>
            </p>
            <nav className={styles.navMock} aria-label={`Vista del menú de ${page}`}>
              {links.map((l) => (
                <span key={l.href + l.text} data-current={l.current === 'page'}>
                  {l.text}
                </span>
              ))}
            </nav>
            <p className={styles.caption}>
              {broken.length > 0
                ? `Queda ${broken[0]!.current} sin sustituir: falta el argumento o replace.undefined.`
                : current.length === 1
                  ? `aria-current="page" en «${current[0]!.text}»: el lector de pantalla dice «página actual».`
                  : current.length === 0
                    ? 'Ningún enlace marcado como página actual.'
                    : 'Hay más de un enlace marcado como página actual.'}
            </p>
          </section>
        )
      })}
    </div>
  )
}
