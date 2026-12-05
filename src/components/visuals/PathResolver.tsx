import { useId, useState } from 'react'
import { resolveSpecifier } from '../../engine/simulator/graph'
import { isFile } from '../../engine/vfs/vfs'
import { useProjectStore } from '../../store/project'
import styles from './Visuals.module.css'

const FROM = ['index.html', 'src/js/main.js', 'src/css/style.css']

/**
 * Comprobador de rutas sobre el proyecto real de la lección: dónde apunta
 * una ruta escrita en un archivo y si el servidor la encontraría (200) o no (404).
 */
export function PathResolver() {
  const vfs = useProjectStore((s) => s.vfs)
  const [from, setFrom] = useState(FROM[0]!)
  const [spec, setSpec] = useState('/src/assets/image/logo.png')
  const id = useId()

  const resolved = resolveSpecifier(from, spec.trim())
  const inPublic =
    spec.trim().startsWith('/') && resolved !== null && isFile(vfs, `public/${resolved}`)
  const found = resolved !== null && (isFile(vfs, resolved) || inPublic)
  const kind = spec.trim().startsWith('/')
    ? 'Empieza por /: se busca desde la raíz del proyecto (y en public/).'
    : spec.trim().startsWith('.')
      ? `Empieza por ./ o ../: se busca desde la carpeta de ${from}.`
      : 'Sin / ni ./: en un import, Vite la busca en node_modules; en HTML o CSS, junto al archivo.'

  return (
    <div className={styles.visual}>
      <div className={styles.formRow}>
        <label htmlFor={`${id}-from`}>Escrita en</label>
        <select id={`${id}-from`} value={from} onChange={(e) => setFrom(e.target.value)}>
          {FROM.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </div>
      <div className={styles.formRow}>
        <label htmlFor={`${id}-spec`}>Ruta</label>
        <input
          id={`${id}-spec`}
          className={styles.textInput}
          value={spec}
          spellCheck={false}
          onChange={(e) => setSpec(e.target.value)}
        />
      </div>
      <p className={styles.caption}>{kind}</p>
      <div className={styles.verdict} data-ok={found} role="status" aria-live="polite">
        <span aria-hidden="true">{found ? '✅' : '⛔'}</span>
        <div>
          <strong>
            {resolved === null
              ? spec.trim() === ''
                ? 'Escribe una ruta'
                : /^[a-z@]/i.test(spec.trim()) && !/^[a-z]+:/i.test(spec.trim())
                  ? 'Nombre de paquete: Vite lo busca en node_modules'
                  : 'Dirección externa: no la sirve tu proyecto'
              : found
                ? `200 · ${inPublic ? `public/${resolved}` : resolved}`
                : `404 · no existe ${resolved || '(raíz)'}`}
          </strong>
          <p className={styles.caption}>
            {found
              ? 'El servidor encuentra el archivo en tu proyecto.'
              : 'Compara la ruta con el árbol de archivos letra a letra.'}
          </p>
        </div>
      </div>
    </div>
  )
}
