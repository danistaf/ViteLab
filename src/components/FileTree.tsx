import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import type { FileStatus } from '../engine/vfs/diff'
import { buildTree, type TreeNode } from '../engine/vfs/vfs'
import type { ProjectSnapshot } from '../engine/types'
import styles from './FileTree.module.css'

interface FileTreeProps {
  vfs: ProjectSnapshot
  statuses: Record<string, FileStatus>
  selected: string | null
  onSelect: (path: string) => void
  rootLabel?: string
}

const STATUS_LABEL: Record<FileStatus, string> = { new: 'nuevo', modified: 'modificado' }
/** Carpetas que empiezan cerradas por su tamaño */
const COLLAPSED_BY_DEFAULT = /^(node_modules|dist)$/

/** Árbol de archivos accesible (patrón ARIA tree) con marcas de nuevo y modificado. */
export function FileTree({ vfs, statuses, selected, onSelect, rootLabel }: FileTreeProps) {
  const tree = useMemo(() => buildTree(vfs), [vfs])
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [focused, setFocused] = useState<string | null>(null)
  const refs = useRef<Record<string, HTMLDivElement | null>>({})

  const isOpen = (n: TreeNode) => !(collapsed[n.path] ?? COLLAPSED_BY_DEFAULT.test(n.path))

  const visible = useMemo(() => {
    const list: { node: TreeNode; depth: number; parent: string | null }[] = []
    const walk = (nodes: TreeNode[], depth: number, parent: string | null) => {
      for (const node of nodes) {
        list.push({ node, depth, parent })
        if (node.type === 'dir' && isOpen(node)) walk(node.children ?? [], depth + 1, node.path)
      }
    }
    walk(tree, 0, null)
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tree, collapsed])

  if (tree.length === 0) {
    return <p className={styles.empty}>El proyecto está vacío. Créalo desde la terminal.</p>
  }

  const current =
    focused && visible.some((v) => v.node.path === focused) ? focused : visible[0]?.node.path
  const focusPath = (path: string | undefined) => {
    if (!path) return
    setFocused(path)
    refs.current[path]?.focus()
  }
  const toggle = (node: TreeNode, open?: boolean) =>
    setCollapsed((c) => ({ ...c, [node.path]: open === undefined ? isOpen(node) : !open }))

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const item = visible[index]
    if (!item) return
    const { node, parent } = item
    switch (e.key) {
      case 'ArrowDown':
        focusPath(visible[index + 1]?.node.path)
        break
      case 'ArrowUp':
        focusPath(visible[index - 1]?.node.path)
        break
      case 'ArrowRight':
        if (node.type === 'dir') {
          if (!isOpen(node)) toggle(node, true)
          else focusPath(node.children?.[0]?.path)
        }
        break
      case 'ArrowLeft':
        if (node.type === 'dir' && isOpen(node)) toggle(node, false)
        else if (parent) focusPath(parent)
        break
      case 'Home':
        focusPath(visible[0]?.node.path)
        break
      case 'End':
        focusPath(visible.at(-1)?.node.path)
        break
      case 'Enter':
      case ' ':
        onSelect(node.path)
        if (node.type === 'dir') toggle(node)
        break
      default:
        return
    }
    e.preventDefault()
  }

  return (
    <div className={styles.wrapper}>
      {rootLabel && <div className={styles.root}>📁 {rootLabel}</div>}
      <div role="tree" aria-label="Archivos del proyecto" className={styles.tree}>
        {visible.map(({ node, depth }, index) => {
          const status = statuses[node.path]
          const open = node.type === 'dir' && isOpen(node)
          return (
            <div
              key={node.path}
              ref={(el) => {
                refs.current[node.path] = el
              }}
              role="treeitem"
              aria-level={depth + 1}
              aria-expanded={node.type === 'dir' ? open : undefined}
              aria-selected={selected === node.path}
              tabIndex={current === node.path ? 0 : -1}
              className={styles.item}
              data-status={status}
              style={{ paddingLeft: `calc(${depth} * 1rem + 0.5rem)` }}
              onClick={() => {
                setFocused(node.path)
                onSelect(node.path)
                if (node.type === 'dir') toggle(node)
              }}
              onKeyDown={(e) => onKeyDown(e, index)}
            >
              <span className={styles.icon} aria-hidden="true">
                {node.type === 'dir' ? (open ? '▾ 📂' : '▸ 📁') : fileIcon(node.name)}
              </span>
              <span className={styles.name}>{node.name}</span>
              {status && (
                <span className={styles.badge} data-status={status}>
                  {STATUS_LABEL[status]}
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function fileIcon(name: string): string {
  if (/\.html$/.test(name)) return '🌐'
  if (/\.css$/.test(name)) return '🎨'
  if (/\.js$/.test(name)) return '📜'
  if (/\.json$/.test(name)) return '📦'
  if (/\.(png|jpe?g|svg|webp|avif|gif)$/.test(name)) return '🖼'
  return '📄'
}
