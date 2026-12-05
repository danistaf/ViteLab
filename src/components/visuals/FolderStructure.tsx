import { useId, useState } from 'react'
import styles from './Visuals.module.css'

const FOLDERS = [
  { path: '(raíz)', text: 'index.html: la puerta de entrada de Vite.' },
  { path: 'public/', text: 'Se copia tal cual a dist/, con el mismo nombre.' },
  { path: 'src/css/', text: 'Hojas de estilos. Vite las procesa y minifica.' },
  { path: 'src/js/', text: 'Módulos de JavaScript. main.js es la entrada.' },
  { path: 'src/assets/images/', text: 'Imágenes que usa tu código. Vite les pone hash.' },
] as const

type Folder = (typeof FOLDERS)[number]['path']

const FILES: { name: string; folder: Folder; why: string }[] = [
  {
    name: 'index.html',
    folder: '(raíz)',
    why: 'Vite empieza siempre por el index.html de la raíz.',
  },
  { name: 'menu.js', folder: 'src/js/', why: 'Es un módulo de JavaScript.' },
  {
    name: 'robots.txt',
    folder: 'public/',
    why: 'Los buscadores lo piden con ese nombre exacto: no puede llevar hash.',
  },
  {
    name: 'portada.webp',
    folder: 'src/assets/images/',
    why: 'La usa tu página: así Vite la procesa y le pone hash.',
  },
  { name: 'style.css', folder: 'src/css/', why: 'Es una hoja de estilos.' },
  {
    name: 'favicon.svg',
    folder: 'public/',
    why: 'index.html lo enlaza como /favicon.svg y debe conservar su nombre.',
  },
]

/** Estructura definitiva del curso y un pequeño ejercicio de clasificar archivos. */
export function FolderStructure() {
  const [answers, setAnswers] = useState<Record<string, Folder | ''>>({})
  const id = useId()
  const correct = FILES.filter((f) => answers[f.name] === f.folder).length

  return (
    <div className={styles.visual}>
      <ul className={styles.folderMap} aria-label="Estructura definitiva">
        {FOLDERS.map((f) => (
          <li key={f.path}>
            <code>{f.path === '(raíz)' ? 'mi-web/' : f.path}</code>
            <span>{f.text}</span>
          </li>
        ))}
      </ul>
      <p className={styles.caption}>¿Dónde va cada archivo?</p>
      <div className={styles.classify}>
        {FILES.map((file) => {
          const answer = answers[file.name] ?? ''
          const state = answer === '' ? 'empty' : answer === file.folder ? 'ok' : 'ko'
          return (
            <div key={file.name} className={styles.classifyRow} data-state={state}>
              <label htmlFor={`${id}-${file.name}`}>
                <code>{file.name}</code>
              </label>
              <select
                id={`${id}-${file.name}`}
                value={answer}
                onChange={(e) =>
                  setAnswers((a) => ({ ...a, [file.name]: e.target.value as Folder | '' }))
                }
              >
                <option value="">Elige carpeta…</option>
                {FOLDERS.map((f) => (
                  <option key={f.path} value={f.path}>
                    {f.path}
                  </option>
                ))}
              </select>
              <span className={styles.classifyResult} aria-live="polite">
                {state === 'ok' ? `✓ ${file.why}` : state === 'ko' ? '✗ Prueba otra carpeta' : ''}
              </span>
            </div>
          )
        })}
      </div>
      <p className={styles.legend} role="status">
        {correct} de {FILES.length} bien colocados
      </p>
    </div>
  )
}
