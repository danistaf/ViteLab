import { useProjectStore } from '../store/project'
import { SimulatorView } from './SimulatorView'
import { Terminal } from './Terminal'
import styles from './TerminalPanel.module.css'

/** Terminal simulada y, al lado, la animación del último dev / build / preview. */
export function TerminalPanel() {
  const simRun = useProjectStore((s) => s.simRun)
  return (
    <div className={styles.layout} data-has-sim={simRun !== null}>
      <div className={styles.terminal}>
        <Terminal />
      </div>
      {simRun && (
        <div className={styles.sim}>
          <SimulatorView mode={simRun.mode} events={simRun.events} runId={simRun.id} />
        </div>
      )}
    </div>
  )
}
