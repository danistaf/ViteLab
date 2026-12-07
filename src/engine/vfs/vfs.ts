/**
 * Sistema de archivos virtual. Funciones puras e inmutables sobre ProjectSnapshot
 * (un objeto ruta → archivo). Las carpetas existen de forma implícita por sus archivos;
 * una carpeta vacía o generada se marca con { kind: 'dir' }.
 */
import type { FileEntry, ProjectSnapshot, SnapshotPatch } from '../types'

const encoder = new TextEncoder()

/** "./src//main.js/" → "src/main.js" */
export function normalizePath(path: string): string {
  return path
    .replace(/\\/g, '/')
    .split('/')
    .filter((part) => part !== '' && part !== '.')
    .reduce<string[]>((parts, part) => {
      if (part === '..') parts.pop()
      else parts.push(part)
      return parts
    }, [])
    .join('/')
}

export function dirname(path: string): string {
  const i = path.lastIndexOf('/')
  return i === -1 ? '' : path.slice(0, i)
}

export function basename(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1)
}

export function extension(path: string): string {
  const name = basename(path)
  const i = name.lastIndexOf('.')
  return i <= 0 ? '' : name.slice(i + 1).toLowerCase()
}

export function exists(vfs: ProjectSnapshot, path: string): boolean {
  const p = normalizePath(path)
  return p === '' || p in vfs || isDir(vfs, p)
}

export function isDir(vfs: ProjectSnapshot, path: string): boolean {
  const p = normalizePath(path)
  if (p === '') return true
  if (vfs[p]?.kind === 'dir') return true
  const prefix = `${p}/`
  return Object.keys(vfs).some((k) => k.startsWith(prefix))
}

export function isFile(vfs: ProjectSnapshot, path: string): boolean {
  const entry = vfs[normalizePath(path)]
  return entry !== undefined && entry.kind !== 'dir'
}

export function readText(vfs: ProjectSnapshot, path: string): string | undefined {
  const entry = vfs[normalizePath(path)]
  return entry?.kind === 'text' ? entry.content : undefined
}

export function writeFile(vfs: ProjectSnapshot, path: string, entry: FileEntry): ProjectSnapshot {
  const p = normalizePath(path)
  if (p === '') return vfs
  const next = { ...vfs, [p]: entry }
  // Una carpeta que recibe un archivo ya no necesita su marca de "vacía"
  for (let dir = dirname(p); dir !== ''; dir = dirname(dir)) {
    if (next[dir]?.kind === 'dir') delete next[dir]
  }
  return next
}

export function writeText(vfs: ProjectSnapshot, path: string, content: string): ProjectSnapshot {
  return writeFile(vfs, path, { kind: 'text', content })
}

export function mkdir(vfs: ProjectSnapshot, path: string): ProjectSnapshot {
  const p = normalizePath(path)
  if (p === '' || isDir(vfs, p)) return vfs
  return { ...vfs, [p]: { kind: 'dir' } }
}

/** Borra un archivo o una carpeta con todo su contenido. */
export function remove(vfs: ProjectSnapshot, path: string): ProjectSnapshot {
  const p = normalizePath(path)
  const prefix = `${p}/`
  const next: ProjectSnapshot = {}
  for (const [k, v] of Object.entries(vfs)) {
    if (k !== p && !k.startsWith(prefix)) next[k] = v
  }
  return next
}

/** Mueve o renombra un archivo o una carpeta. */
export function move(vfs: ProjectSnapshot, from: string, to: string): ProjectSnapshot {
  const f = normalizePath(from)
  const t = normalizePath(to)
  if (f === t || !exists(vfs, f)) return vfs
  const prefix = `${f}/`
  let next: ProjectSnapshot = {}
  const moved: [string, FileEntry][] = []
  for (const [k, v] of Object.entries(vfs)) {
    if (k === f) moved.push([t, v])
    else if (k.startsWith(prefix)) moved.push([t + k.slice(f.length), v])
    else next[k] = v
  }
  for (const [k, v] of moved) next = writeFile(next, k, v)
  return next
}

export function applyPatch(
  vfs: ProjectSnapshot,
  patch: SnapshotPatch | undefined,
): ProjectSnapshot {
  if (!patch) return vfs
  let next = vfs
  for (const path of patch.remove ?? []) next = remove(next, path)
  for (const [from, to] of patch.move ?? []) next = move(next, from, to)
  for (const [path, entry] of Object.entries(patch.add ?? {})) {
    next = entry.kind === 'dir' ? mkdir(next, path) : writeFile(next, path, entry)
  }
  return next
}

/** Bytes que ocupa un archivo (UTF-8 para el texto). */
export function entrySize(entry: FileEntry | undefined): number {
  if (!entry) return 0
  if (entry.kind === 'text') return encoder.encode(entry.content).length
  if (entry.kind === 'image' || entry.kind === 'binary') return entry.bytes
  return 0
}

export interface DirEntry {
  name: string
  path: string
  type: 'dir' | 'file'
}

/** Contenido directo de una carpeta: primero carpetas, luego archivos, en orden alfabético. */
export function listDir(vfs: ProjectSnapshot, dir: string): DirEntry[] {
  const d = normalizePath(dir)
  const prefix = d === '' ? '' : `${d}/`
  const seen = new Map<string, DirEntry>()
  for (const [k, v] of Object.entries(vfs)) {
    if (!k.startsWith(prefix) || k === d) continue
    const rest = k.slice(prefix.length)
    const name = rest.split('/')[0] ?? rest
    // La carpeta .git (estado del repositorio simulado) no se muestra, como en un editor
    if (d === '' && name === '.git') continue
    const path = prefix + name
    const type = rest.includes('/') || v.kind === 'dir' ? 'dir' : 'file'
    if (!seen.has(name) || type === 'dir') seen.set(name, { name, path, type })
  }
  return [...seen.values()].sort((a, b) =>
    a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'dir' ? -1 : 1,
  )
}

export interface TreeNode {
  name: string
  path: string
  type: 'dir' | 'file'
  children?: TreeNode[]
}

export function buildTree(vfs: ProjectSnapshot, dir = ''): TreeNode[] {
  return listDir(vfs, dir).map((e) =>
    e.type === 'dir' ? { ...e, children: buildTree(vfs, e.path) } : e,
  )
}

export function snapshotsEqual(a: ProjectSnapshot, b: ProjectSnapshot): boolean {
  const ka = Object.keys(a).sort()
  const kb = Object.keys(b).sort()
  if (ka.length !== kb.length) return false
  return ka.every((k, i) => k === kb[i] && JSON.stringify(a[k]) === JSON.stringify(b[k]))
}
