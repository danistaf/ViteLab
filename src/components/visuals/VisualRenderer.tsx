import type { VisualId } from '../../engine/types'
import { HmrVsReload } from './HmrVsReload'
import { ModuleScale } from './ModuleScale'
import { StartupRace } from './StartupRace'
import type { KnownVisualId } from './catalog'

/**
 * Catálogo de visuales animadas. Una lección nombra su visual por id (Step.visual
 * o Demo 'visual'); añadir una visual nueva no obliga a tocar el motor de lecciones.
 */
const VISUALS: Record<KnownVisualId, () => React.JSX.Element> = {
  'startup-race': StartupRace,
  'module-scale': ModuleScale,
  'hmr-vs-reload': HmrVsReload,
}

export function VisualRenderer({ id }: { id: VisualId }) {
  const Visual = VISUALS[id as KnownVisualId]
  return Visual ? <Visual /> : null
}
