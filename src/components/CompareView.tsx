import { useId, useState, type ReactNode } from 'react'
import { lineDiff } from '../engine/vfs/diff'
import type { DiffKind } from '../engine/types'
import { Switch } from './Switch'
import styles from './CompareView.module.css'

export interface ComparePaneData {
  label: string
  /** Texto (código) o contenido ya renderizado */
  content: string | ReactNode
  filename?: string
  bytes?: number
}

interface CompareViewProps {
  left: ComparePaneData
  right: ComparePaneData
  /** toggle: un interruptor alterna entre los dos; slider: deslizador que revela uno sobre otro */
  control: 'toggle' | 'slider'
  highlight?: DiffKind[]
  /** Título accesible del comparador */
  title?: string
}

/**
 * Comparador genérico de dos paneles. No sabe nada de ninguna lección:
 * recibe etiquetas y contenido y, si se pide, resalta tamaño, nombre y líneas.
 */
export function CompareView({ left, right, control, highlight = [], title }: CompareViewProps) {
  const [showRight, setShowRight] = useState(false)
  const [position, setPosition] = useState(50)
  const sliderId = useId()

  const diffs = (
    <ul className={styles.diffs}>
      {highlight.includes('size') && left.bytes !== undefined && right.bytes !== undefined && (
        <li>
          <strong>Tamaño:</strong> {formatBytes(left.bytes)} → {formatBytes(right.bytes)}{' '}
          <span className={right.bytes <= left.bytes ? styles.good : styles.bad}>
            ({percent(left.bytes, right.bytes)})
          </span>
        </li>
      )}
      {highlight.includes('filename') && left.filename && right.filename && (
        <li>
          <strong>Nombre:</strong> <code>{left.filename}</code> → <code>{right.filename}</code>
        </li>
      )}
      {highlight.includes('lines') &&
        typeof left.content === 'string' &&
        typeof right.content === 'string' && <LineSummary a={left.content} b={right.content} />}
    </ul>
  )

  const showLines =
    highlight.includes('lines') &&
    typeof left.content === 'string' &&
    typeof right.content === 'string'

  return (
    <figure
      className={styles.compare}
      aria-label={title ?? `${left.label} frente a ${right.label}`}
    >
      {control === 'toggle' ? (
        <>
          <div className={styles.controls}>
            <span className={!showRight ? styles.active : undefined}>{left.label}</span>
            <Switch
              label={`Mostrar ${showRight ? left.label : right.label}`}
              checked={showRight}
              onChange={setShowRight}
            />
            <span className={showRight ? styles.active : undefined}>{right.label}</span>
          </div>
          <Pane
            data={showRight ? right : left}
            other={showLines ? (showRight ? left : right) : undefined}
            side={showRight ? 'right' : 'left'}
          />
        </>
      ) : (
        <>
          <div className={styles.controls}>
            <span>{left.label}</span>
            <label htmlFor={sliderId} className="visually-hidden">
              Proporción entre {left.label} y {right.label}
            </label>
            <input
              id={sliderId}
              type="range"
              min={0}
              max={100}
              value={position}
              onChange={(e) => setPosition(Number(e.target.value))}
              className={styles.slider}
            />
            <span>{right.label}</span>
          </div>
          <div className={styles.stack}>
            <div className={styles.layer}>
              <Pane data={right} side="right" />
            </div>
            <div
              className={styles.layer}
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
              aria-hidden={position === 0}
            >
              <Pane data={left} side="left" />
            </div>
            <div className={styles.divider} style={{ left: `${position}%` }} aria-hidden="true" />
          </div>
        </>
      )}
      {highlight.length > 0 && diffs}
    </figure>
  )
}

function Pane({
  data,
  other,
  side,
}: {
  data: ComparePaneData
  other?: ComparePaneData
  side: 'left' | 'right'
}) {
  return (
    <div className={styles.pane} data-side={side}>
      <div className={styles.paneHeader}>
        <strong>{data.label}</strong>
        {data.filename && <code>{data.filename}</code>}
        {data.bytes !== undefined && <span>{formatBytes(data.bytes)}</span>}
      </div>
      {typeof data.content === 'string' ? (
        other && typeof other.content === 'string' ? (
          <DiffCode
            before={side === 'right' ? other.content : data.content}
            after={side === 'right' ? data.content : other.content}
            side={side}
          />
        ) : (
          <pre tabIndex={0} className={styles.code}>
            {data.content}
          </pre>
        )
      ) : (
        <div className={styles.rendered}>{data.content}</div>
      )}
    </div>
  )
}

/** Muestra un lado del diff: el izquierdo marca lo que se quita, el derecho lo que se añade. */
function DiffCode({
  before,
  after,
  side,
}: {
  before: string
  after: string
  side: 'left' | 'right'
}) {
  const changes = lineDiff(before, after).filter((c) =>
    side === 'left' ? c.type !== 'add' : c.type !== 'remove',
  )
  return (
    <pre tabIndex={0} className={styles.code}>
      {changes.map((c, i) => (
        <div key={i} className={styles[c.type]}>
          <span aria-hidden="true">
            {c.type === 'add' ? '+ ' : c.type === 'remove' ? '- ' : '  '}
          </span>
          {c.type !== 'same' && (
            <span className="visually-hidden">{c.type === 'add' ? 'añadida: ' : 'quitada: '}</span>
          )}
          {c.text}
        </div>
      ))}
    </pre>
  )
}

function LineSummary({ a, b }: { a: string; b: string }) {
  const d = lineDiff(a, b)
  const added = d.filter((c) => c.type === 'add').length
  const removed = d.filter((c) => c.type === 'remove').length
  return (
    <li>
      <strong>Líneas:</strong> <span className={styles.good}>+{added}</span>{' '}
      <span className={styles.bad}>−{removed}</span>
    </li>
  )
}

function formatBytes(bytes: number): string {
  return bytes < 1000 ? `${bytes} B` : `${(bytes / 1000).toFixed(2)} kB`
}

function percent(a: number, b: number): string {
  if (a === 0) return 'nuevo'
  const p = Math.round(((b - a) / a) * 100)
  return `${p > 0 ? '+' : ''}${p} %`
}
