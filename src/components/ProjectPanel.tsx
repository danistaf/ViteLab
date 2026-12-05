import { useMemo, useRef } from 'react'
import { fileStatuses } from '../engine/vfs/diff'
import { isDir } from '../engine/vfs/vfs'
import type { ProjectSnapshot } from '../engine/types'
import { useProjectStore } from '../store/project'
import { ChangesView } from './ChangesView'
import { FileEditor } from './FileEditor'
import { FileTree } from './FileTree'
import styles from './ProjectPanel.module.css'

interface ProjectPanelProps {
  /** Instantáneas de inicio y final de la lección, para "Ver cambios" */
  start: ProjectSnapshot
  end: ProjectSnapshot
}

/** Panel Proyecto: árbol de archivos, editor, "Ver cambios" y reinicio de la lección. */
export function ProjectPanel({ start, end }: ProjectPanelProps) {
  const vfs = useProjectStore((s) => s.vfs)
  const startVfs = useProjectStore((s) => s.startVfs)
  const selected = useProjectStore((s) => s.selected)
  const projectName = useProjectStore((s) => s.session.projectName)
  const select = useProjectStore((s) => s.select)
  const editFile = useProjectStore((s) => s.editFile)
  const reset = useProjectStore((s) => s.reset)
  const dialog = useRef<HTMLDialogElement>(null)

  const statuses = useMemo(() => fileStatuses(startVfs, vfs), [startVfs, vfs])

  return (
    <div className={styles.panel}>
      <div className={styles.toolbar}>
        <button type="button" className="btn" onClick={() => dialog.current?.showModal()}>
          Ver cambios
        </button>
        <button type="button" className="btn" onClick={reset}>
          ↺ Reiniciar lección
        </button>
      </div>
      <div className={styles.tree}>
        <FileTree
          vfs={vfs}
          statuses={statuses}
          selected={selected}
          onSelect={select}
          rootLabel={projectName ?? undefined}
        />
      </div>
      {selected && (
        <div className={styles.editor}>
          <FileEditor
            path={selected}
            entry={vfs[selected]}
            isDir={isDir(vfs, selected)}
            onChange={(content) => editFile(selected, content)}
          />
        </div>
      )}
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="cambios-titulo">
        <div className={styles.dialogHeader}>
          <h2 id="cambios-titulo">Cambios de esta lección</h2>
          <button type="button" className="btn" onClick={() => dialog.current?.close()}>
            Cerrar
          </button>
        </div>
        <ChangesView before={start} after={end} />
      </dialog>
    </div>
  )
}
