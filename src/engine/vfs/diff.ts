import type { ProjectSnapshot } from '../types'
import { dirname } from './vfs'

export interface SnapshotDiff {
  added: string[]
  removed: string[]
  modified: string[]
}

export function diffSnapshots(before: ProjectSnapshot, after: ProjectSnapshot): SnapshotDiff {
  const added: string[] = []
  const removed: string[] = []
  const modified: string[] = []
  for (const [path, entry] of Object.entries(after)) {
    const old = before[path]
    if (!old) added.push(path)
    else if (JSON.stringify(old) !== JSON.stringify(entry)) modified.push(path)
  }
  for (const path of Object.keys(before)) if (!(path in after)) removed.push(path)
  return { added: added.sort(), removed: removed.sort(), modified: modified.sort() }
}

export type FileStatus = 'new' | 'modified'

/**
 * Marcas para el árbol: archivos nuevos o modificados y, de forma heredada,
 * las carpetas que los contienen (una carpeta nueva solo si no existía antes).
 */
export function fileStatuses(
  before: ProjectSnapshot,
  after: ProjectSnapshot,
): Record<string, FileStatus> {
  const visible = (p: string) => p !== '.git' && !p.startsWith('.git/')
  const { added: allAdded, modified: allModified } = diffSnapshots(before, after)
  const added = allAdded.filter(visible)
  const modified = allModified.filter(visible)
  const status: Record<string, FileStatus> = {}
  const beforeDirs = new Set<string>()
  for (const p of Object.keys(before)) {
    for (let d = dirname(p); d !== ''; d = dirname(d)) beforeDirs.add(d)
    if (before[p]?.kind === 'dir') beforeDirs.add(p)
  }
  const mark = (path: string, s: FileStatus) => {
    status[path] = s
    for (let d = dirname(path); d !== ''; d = dirname(d)) {
      const dirStatus: FileStatus = beforeDirs.has(d) ? 'modified' : 'new'
      if (status[d] !== 'new') status[d] = dirStatus
    }
  }
  for (const p of added) mark(p, 'new')
  for (const p of modified) mark(p, 'modified')
  return status
}

export type LineChange = { type: 'same' | 'add' | 'remove'; text: string }

/** Diferencia línea a línea (LCS). Pensada para archivos pequeños del proyecto. */
export function lineDiff(before: string, after: string): LineChange[] {
  const a = before === '' ? [] : before.split('\n')
  const b = after === '' ? [] : after.split('\n')
  const n = a.length
  const m = b.length
  if (n * m > 4_000_000) {
    return [
      ...a.map((text) => ({ type: 'remove' as const, text })),
      ...b.map((text) => ({ type: 'add' as const, text })),
    ]
  }
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i]![j] =
        a[i] === b[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!)
    }
  }
  const out: LineChange[] = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push({ type: 'same', text: a[i]! })
      i++
      j++
    } else if (lcs[i + 1]![j]! >= lcs[i]![j + 1]!) {
      out.push({ type: 'remove', text: a[i++]! })
    } else {
      out.push({ type: 'add', text: b[j++]! })
    }
  }
  while (i < n) out.push({ type: 'remove', text: a[i++]! })
  while (j < m) out.push({ type: 'add', text: b[j++]! })
  return out
}
