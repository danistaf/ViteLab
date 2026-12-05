import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { KNOWN_COMMANDS, promptFor } from '../engine/terminal/terminal'
import { useProjectStore } from '../store/project'
import styles from './Terminal.module.css'

/** Terminal simulada: historial con ↑/↓, autocompletado con Tab y Ctrl+C para parar servidores. */
export function Terminal() {
  const lines = useProjectStore((s) => s.lines)
  const session = useProjectStore((s) => s.session)
  const history = useProjectStore((s) => s.history)
  const run = useProjectStore((s) => s.run)
  const [input, setInput] = useState('')
  const [cursor, setCursor] = useState<number | null>(null)
  const outputRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Desplaza solo la salida de la terminal (no la página) hasta la última línea
  useEffect(() => {
    const el = outputRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  const submit = () => {
    run(input)
    setInput('')
    setCursor(null)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      submit()
    } else if (e.key === 'ArrowUp' && history.length > 0) {
      const i = cursor === null ? history.length - 1 : Math.max(0, cursor - 1)
      setCursor(i)
      setInput(history[i] ?? '')
    } else if (e.key === 'ArrowDown' && cursor !== null) {
      const i = cursor + 1
      setCursor(i >= history.length ? null : i)
      setInput(i >= history.length ? '' : (history[i] ?? ''))
    } else if (e.key === 'Tab' && input.trim()) {
      const match = KNOWN_COMMANDS.find((c) => c.startsWith(input.trim()) && c !== input.trim())
      if (!match) return
      setInput(match)
    } else if (e.key === 'c' && e.ctrlKey && session.server) {
      run('^C')
      setInput('')
    } else {
      return
    }
    e.preventDefault()
  }

  return (
    <div className={styles.terminal} onClick={() => inputRef.current?.focus()} role="presentation">
      <div
        ref={outputRef}
        className={styles.output}
        role="log"
        aria-live="polite"
        aria-label="Salida de la terminal"
      >
        {lines.length === 0 && (
          <p className={styles.welcome}>
            Terminal simulada. Escribe <code>help</code> para ver los comandos disponibles.
          </p>
        )}
        {lines.map((l, i) => (
          <div key={i} className={styles.line} data-tone={l.tone ?? 'normal'}>
            {l.text || '\u00a0'}
          </div>
        ))}
      </div>
      <div className={styles.inputRow}>
        <label htmlFor="terminal-input" className={styles.prompt}>
          {session.server ? `[${session.server.kind}]` : promptFor(session)}
        </label>
        <input
          ref={inputRef}
          id="terminal-input"
          className={styles.input}
          value={input}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={session.server ? 'q o Ctrl+C para parar el servidor' : 'escribe un comando…'}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
        />
      </div>
    </div>
  )
}
