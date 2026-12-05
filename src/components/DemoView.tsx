import type { Demo } from '../engine/types'
import { CompareView } from './CompareView'
import { SimulatorView } from './SimulatorView'
import { VisualRenderer } from './visuals/VisualRenderer'

/** Pinta la demostración de una lección a partir de sus datos. */
export function DemoView({ demo }: { demo: Demo }) {
  switch (demo.type) {
    case 'compare':
      return (
        <CompareView
          left={demo.left}
          right={demo.right}
          control={demo.control}
          highlight={demo.highlight}
        />
      )
    case 'simulator':
      return <SimulatorView mode={demo.mode} events={demo.script} />
    case 'terminal':
      return (
        <div>
          <p>Prueba estos comandos en la terminal:</p>
          <ul>
            {demo.commands.map((c) => (
              <li key={c}>
                <code>{c}</code>
              </li>
            ))}
          </ul>
        </div>
      )
    case 'visual':
      return <VisualRenderer id={demo.visual} />
  }
}
