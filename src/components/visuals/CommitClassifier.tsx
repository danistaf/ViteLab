import { useId, useState } from 'react'
import styles from './Visuals.module.css'

const TYPES = ['feat', 'fix', 'docs', 'style', 'refactor', 'chore'] as const
type Type = (typeof TYPES)[number]

const MEANING: Record<Type, string> = {
  feat: 'algo nuevo para quien usa la web',
  fix: 'corrige un error',
  docs: 'solo documentación',
  style: 'formato del código, sin cambiar lo que hace',
  refactor: 'reorganiza el código sin cambiar lo que hace',
  chore: 'tareas de mantenimiento (dependencias, configuración)',
}

const CHANGES: { text: string; type: Type }[] = [
  { text: 'Añades un formulario de contacto', type: 'feat' },
  { text: 'El enlace del menú llevaba a una página que no existe', type: 'fix' },
  { text: 'Explicas en README.md cómo arrancar el proyecto', type: 'docs' },
  { text: 'Corriges la sangría de main.js sin tocar nada más', type: 'style' },
  {
    text: 'Separas el código del menú en src/js/menu.js, sin cambiar lo que hace',
    type: 'refactor',
  },
  { text: 'Actualizas la versión de Vite en package.json', type: 'chore' },
]

/** Clasificar cambios con los tipos de Conventional Commits. */
export function CommitClassifier() {
  const [answers, setAnswers] = useState<Record<number, Type | ''>>({})
  const id = useId()
  const correct = CHANGES.filter((c, i) => answers[i] === c.type).length

  return (
    <div className={styles.visual}>
      <ul className={styles.folderMap} aria-label="Tipos de commit">
        {TYPES.map((t) => (
          <li key={t}>
            <code>{t}:</code>
            <span>{MEANING[t]}</span>
          </li>
        ))}
      </ul>
      <div className={styles.classify}>
        {CHANGES.map((c, i) => {
          const answer = answers[i] ?? ''
          const state = answer === '' ? 'empty' : answer === c.type ? 'ok' : 'ko'
          return (
            <div key={c.text} className={styles.classifyRow} data-state={state}>
              <label htmlFor={`${id}-${i}`}>{c.text}</label>
              <select
                id={`${id}-${i}`}
                value={answer}
                onChange={(e) => setAnswers((a) => ({ ...a, [i]: e.target.value as Type | '' }))}
              >
                <option value="">Elige tipo…</option>
                {TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <span className={styles.classifyResult} aria-live="polite">
                {state === 'ok'
                  ? `✓ ${c.type}: …`
                  : state === 'ko'
                    ? '✗ Lee otra vez qué significa cada tipo'
                    : ''}
              </span>
            </div>
          )
        })}
      </div>
      <p className={styles.legend} role="status">
        {correct} de {CHANGES.length} bien clasificados
      </p>
    </div>
  )
}
