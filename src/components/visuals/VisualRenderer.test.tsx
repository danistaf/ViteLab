import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { VISUAL_IDS } from './catalog'
import { VisualRenderer } from './VisualRenderer'

describe('catálogo de visuales', () => {
  // Cada visual se descarga aparte: comprueba que cada id carga su componente y se muestra
  it.each(VISUAL_IDS.map((id) => [id]))('la visual %s se carga y se muestra', async (id) => {
    const { container } = render(<VisualRenderer id={id} />)
    await waitFor(() => expect(screen.queryByText('Cargando la visual…')).toBeNull())
    expect(container.firstChild).not.toBeNull()
  })

  it('un id desconocido no muestra nada', () => {
    const { container } = render(<VisualRenderer id="no-existe" />)
    expect(container.firstChild).toBeNull()
  })
})
