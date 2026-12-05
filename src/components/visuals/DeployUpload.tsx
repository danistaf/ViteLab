import { useId, useMemo, useState } from 'react'
import { useProjectStore } from '../../store/project'
import { distStatus } from './models'
import styles from './Visuals.module.css'

const CHOICES = [
  { id: 'project', label: 'Toda la carpeta del proyecto' },
  { id: 'src', label: 'Solo la carpeta src/' },
  { id: 'dist', label: 'El contenido de dist/' },
] as const

type Choice = (typeof CHOICES)[number]['id']

/** ¿Qué se sube a un hosting estático? Solo dist/ funciona. */
export function DeployUpload() {
  const vfs = useProjectStore((s) => s.vfs)
  const status = useMemo(() => distStatus(vfs), [vfs])
  const [choice, setChoice] = useState<Choice | null>(null)
  const name = useId()

  const result: Record<Choice, { ok: boolean; title: string; text: string }> = {
    project: {
      ok: false,
      title: 'La página sale rota',
      text: 'index.html carga /src/js/main.js sin procesar. El navegador no entiende import "../css/style.css" y el JavaScript falla. Además subirías src/ y node_modules/, que no hacen falta.',
    },
    src: {
      ok: false,
      title: '404: no hay página',
      text: 'En src/ no está index.html, que es la puerta de entrada. El servidor no encuentra nada que mostrar.',
    },
    dist: {
      ok: status === 'current',
      title:
        status === 'current'
          ? 'Funciona: HTML, CSS y JS listos para producción'
          : status === 'stale'
            ? 'Funciona, pero con la versión vieja'
            : 'No hay dist/ que subir',
      text:
        status === 'current'
          ? 'dist/ es la web ya construida: archivos minificados y con hash. Es lo único que necesita el servidor.'
          : status === 'stale'
            ? 'dist/ es de un build anterior: le faltan los últimos cambios (como el menú). Ejecuta npm run build antes de subirlo.'
            : 'Ejecuta npm run build para generarla.',
    },
  }
  const r = choice ? result[choice] : null

  return (
    <div className={styles.visual}>
      <fieldset className={styles.chips}>
        <legend className={styles.caption}>
          Vas a subir tu web a un hosting estático. ¿Qué subes?
        </legend>
        {CHOICES.map((c) => (
          <label key={c.id} className={styles.chip} data-checked={choice === c.id}>
            <input
              type="radio"
              name={name}
              checked={choice === c.id}
              onChange={() => setChoice(c.id)}
            />
            {c.label}
          </label>
        ))}
      </fieldset>
      {r && (
        <div className={styles.verdict} data-ok={r.ok} role="status">
          <span aria-hidden="true">{r.ok ? '✅' : '⛔'}</span>
          <div>
            <strong>{r.title}</strong>
            <p className={styles.caption}>{r.text}</p>
          </div>
        </div>
      )}
    </div>
  )
}
