import { useMemo, useState } from 'react'
import { isGitInternal } from '../engine/terminal/git'
import { diffSnapshots } from '../engine/vfs/diff'
import { entrySize, readText } from '../engine/vfs/vfs'
import type { ProjectSnapshot } from '../engine/types'
import { CompareView } from './CompareView'
import styles from './ChangesView.module.css'

interface ChangesViewProps {
  before: ProjectSnapshot
  after: ProjectSnapshot
}

/** "Ver cambios": diferencia entre la instantánea de inicio y la de final de la lección. */
export function ChangesView({ before, after }: ChangesViewProps) {
  const diff = useMemo(() => {
    const d = diffSnapshots(before, after)
    const visible = (p: string) => !isGitInternal(p)
    return {
      added: d.added.filter(visible),
      removed: d.removed.filter(visible),
      modified: d.modified.filter(visible),
    }
  }, [before, after])
  const [open, setOpen] = useState<string | null>(diff.modified[0] ?? null)
  const total = diff.added.length + diff.removed.length + diff.modified.length

  if (total === 0) return <p>Esta lección no cambia archivos del proyecto.</p>

  // node_modules/ se resume en una línea
  const summarize = (paths: string[]) => {
    const nm = paths.filter((p) => p.startsWith('node_modules/'))
    const rest = paths.filter((p) => !p.startsWith('node_modules/'))
    return nm.length ? [...rest, `node_modules/ (${nm.length} paquetes)`] : rest
  }

  const beforeText = open ? readText(before, open) : undefined
  const afterText = open ? readText(after, open) : undefined

  return (
    <div className={styles.changes}>
      <ul className={styles.list}>
        {summarize(diff.added).map((p) => (
          <li key={p} data-change="added">
            <span aria-hidden="true">＋</span> <code>{p}</code>{' '}
            <span className="visually-hidden">(nuevo)</span>
          </li>
        ))}
        {diff.modified.map((p) => (
          <li key={p} data-change="modified">
            <button
              type="button"
              className={styles.link}
              onClick={() => setOpen(p)}
              aria-pressed={open === p}
            >
              <span aria-hidden="true">✎</span> <code>{p}</code>{' '}
              <span className="visually-hidden">(modificado)</span>
            </button>
          </li>
        ))}
        {summarize(diff.removed).map((p) => (
          <li key={p} data-change="removed">
            <span aria-hidden="true">－</span> <code>{p}</code>{' '}
            <span className="visually-hidden">(eliminado)</span>
          </li>
        ))}
      </ul>
      {open && beforeText !== undefined && afterText !== undefined && (
        <CompareView
          title={`Cambios en ${open}`}
          control="toggle"
          highlight={['lines', 'size']}
          left={{ label: 'Al empezar', content: beforeText, bytes: entrySize(before[open]) }}
          right={{ label: 'Al terminar', content: afterText, bytes: entrySize(after[open]) }}
        />
      )}
    </div>
  )
}
