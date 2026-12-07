import { useEffect, useRef, useState } from 'react'
import { explainPath } from '../content/fileExplanations'
import type { FileEntry } from '../engine/types'
import { entrySize } from '../engine/vfs/vfs'
import styles from './FileEditor.module.css'

interface FileEditorProps {
  path: string
  entry: FileEntry | undefined
  isDir: boolean
  onChange: (content: string) => void
}

/** Editor ligero: textarea con números de línea. Los archivos generados son de solo lectura. */
export function FileEditor({ path, entry, isDir, onChange }: FileEditorProps) {
  const explanation = explainPath(path)
  const readOnly = /^(dist|node_modules)(\/|$)/.test(path) || path === 'package-lock.json'

  return (
    <div className={styles.editor}>
      <div className={styles.header}>
        <code>{path}</code>
        {entry && entry.kind !== 'dir' && (
          <span>{entrySize(entry).toLocaleString('es')} bytes</span>
        )}
        {readOnly && <span className={styles.readonly}>solo lectura</span>}
      </div>
      {explanation && <p className={styles.explanation}>💡 {explanation}</p>}
      {isDir || entry?.kind === 'dir' ? null : entry?.kind === 'image' ? (
        <p className={styles.image}>
          🖼 Imagen {entry.format.toUpperCase()} de {(entry.bytes / 1000).toFixed(2)} kB
        </p>
      ) : entry?.kind === 'binary' ? (
        <p className={styles.image}>📦 {entry.description}</p>
      ) : entry?.kind === 'text' ? (
        <CodeArea
          key={path}
          path={path}
          value={entry.content}
          readOnly={readOnly}
          onChange={onChange}
        />
      ) : null}
    </div>
  )
}

function CodeArea({
  path,
  value,
  readOnly,
  onChange,
}: {
  path: string
  value: string
  readOnly: boolean
  onChange: (v: string) => void
}) {
  const [draft, setDraft] = useState(value)
  const gutter = useRef<HTMLDivElement>(null)
  const lines = draft.split('\n').length

  // Si el archivo cambia desde fuera (terminal, reinicio), se recarga
  const [external, setExternal] = useState(value)
  if (value !== external) {
    setExternal(value)
    setDraft(value)
  }

  // Guardado automático breve, como un editor con autosave
  useEffect(() => {
    if (draft === value) return
    const t = setTimeout(() => onChange(draft), 400)
    return () => clearTimeout(t)
  }, [draft, value, onChange])

  return (
    <div className={styles.code}>
      <div ref={gutter} className={styles.gutter} aria-hidden="true">
        {Array.from({ length: lines }, (_, i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>
      <textarea
        aria-label={`Contenido de ${path}`}
        className={styles.textarea}
        value={draft}
        readOnly={readOnly}
        spellCheck={false}
        wrap="off"
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => draft !== value && onChange(draft)}
        onScroll={(e) => {
          if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop
        }}
        onKeyDown={(e) => {
          if (e.key === 'Tab' && !e.shiftKey && !readOnly) {
            e.preventDefault()
            const el = e.currentTarget
            const { selectionStart: s, selectionEnd: end } = el
            const next = `${draft.slice(0, s)}  ${draft.slice(end)}`
            setDraft(next)
            requestAnimationFrame(() => el.setSelectionRange(s + 2, s + 2))
          }
        }}
      />
    </div>
  )
}
