import { useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { fileStatuses } from '../engine/vfs/diff'
import { dirname, isDir } from '../engine/vfs/vfs'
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
  const [op, setOp] = useState<FileOp | null>(null)

  const statuses = useMemo(() => fileStatuses(startVfs, vfs), [startVfs, vfs])
  const hasProject = Object.keys(vfs).length > 0
  const selectedLocked = !!selected && /^(node_modules|dist)(\/|$)/.test(selected)

  const openOp = (kind: FileOp['kind']) => {
    const folder = selected ? (isDir(vfs, selected) ? selected : dirname(selected)) : ''
    const prefix = folder ? `${folder}/` : ''
    setOp({ kind, value: kind === 'move' ? (selected ?? '') : prefix, error: null })
  }

  return (
    <div className={styles.panel}>
      <div className={styles.toolbar}>
        <button type="button" className="btn" onClick={() => dialog.current?.showModal()}>
          Ver cambios
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setOp(null)
            reset()
          }}
        >
          ↺ Reiniciar lección
        </button>
      </div>
      {hasProject && (
        <div className={styles.toolbar} role="group" aria-label="Archivos">
          <button type="button" className="btn" onClick={() => openOp('file')}>
            + Archivo
          </button>
          <button type="button" className="btn" onClick={() => openOp('dir')}>
            + Carpeta
          </button>
          <button
            type="button"
            className="btn"
            disabled={!selected || selectedLocked}
            onClick={() => openOp('move')}
          >
            Mover o renombrar
          </button>
          <button
            type="button"
            className="btn"
            disabled={!selected || selectedLocked}
            onClick={() => selected && setOp({ kind: 'remove', value: selected, error: null })}
          >
            Borrar
          </button>
        </div>
      )}
      {op && (
        <FileOpForm
          op={op}
          onChange={setOp}
          onCancel={() => setOp(null)}
          onDone={() => setOp(null)}
        />
      )}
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

interface FileOp {
  kind: 'file' | 'dir' | 'move' | 'remove'
  value: string
  error: string | null
}

const OP_LABEL: Record<FileOp['kind'], string> = {
  file: 'Ruta del archivo nuevo',
  dir: 'Ruta de la carpeta nueva',
  move: 'Nueva ruta',
  remove: '',
}

/** Formulario en línea para crear, mover o borrar (sin ventanas emergentes del navegador). */
function FileOpForm({
  op,
  onChange,
  onCancel,
  onDone,
}: {
  op: FileOp
  onChange: (op: FileOp) => void
  onCancel: () => void
  onDone: () => void
}) {
  const id = useId()
  const selected = useProjectStore((s) => s.selected)
  const { createFile, createDir, movePath, removePath } = useProjectStore.getState()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (op.kind === 'remove') {
      removePath(op.value)
      onDone()
      return
    }
    const error =
      op.kind === 'file'
        ? createFile(op.value)
        : op.kind === 'dir'
          ? createDir(op.value)
          : movePath(selected ?? '', op.value)
    if (error) onChange({ ...op, error })
    else onDone()
  }

  return (
    <form
      className={styles.opForm}
      onSubmit={submit}
      onKeyDown={(e) => e.key === 'Escape' && onCancel()}
    >
      {op.kind === 'remove' ? (
        <p className={styles.opQuestion}>
          ¿Borrar <code>{op.value}</code> y todo lo que contenga? Puedes deshacerlo con «Reiniciar
          lección».
        </p>
      ) : (
        <>
          <label htmlFor={id}>{OP_LABEL[op.kind]}</label>
          <input
            id={id}
            className={styles.opInput}
            value={op.value}
            autoFocus
            spellCheck={false}
            aria-describedby={op.error ? `${id}-error` : undefined}
            onChange={(e) => onChange({ ...op, value: e.target.value, error: null })}
          />
        </>
      )}
      <div className={styles.opButtons}>
        <button type="submit" className="btn btn-primary">
          {op.kind === 'remove' ? 'Sí, borrar' : op.kind === 'move' ? 'Mover' : 'Crear'}
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Cancelar
        </button>
      </div>
      {op.error && (
        <p id={`${id}-error`} role="alert" className={styles.opError}>
          {op.error}
        </p>
      )}
    </form>
  )
}
