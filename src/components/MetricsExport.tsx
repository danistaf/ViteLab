import { useState } from 'react'
import { useDraftsStore } from '../store/lessonDrafts'
import { exportProgressJSON, useProgressStore } from '../store/progress'

/** Exporta las métricas de aprendizaje en JSON y permite reiniciar el progreso. */
export function MetricsExport() {
  const [confirming, setConfirming] = useState(false)
  const resetProgress = useProgressStore((s) => s.resetProgress)

  const download = () => {
    const { completed, review, metrics } = useProgressStore.getState()
    const blob = new Blob([exportProgressJSON({ completed, review, metrics })], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `vite-explorer-progreso-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
      <button type="button" className="btn" onClick={download}>
        ⬇ Exportar métricas (JSON)
      </button>
      {confirming ? (
        <>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              resetProgress()
              useDraftsStore.getState().clearAll()
              setConfirming(false)
            }}
          >
            Sí, borrar mi progreso
          </button>
          <button type="button" className="btn" onClick={() => setConfirming(false)}>
            Cancelar
          </button>
        </>
      ) : (
        <button type="button" className="btn" onClick={() => setConfirming(true)}>
          Reiniciar progreso
        </button>
      )}
    </div>
  )
}
