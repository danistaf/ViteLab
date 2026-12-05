import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useProgressStore } from '../store/progress'
import { useSettingsStore } from '../store/settings'
import { routes } from './router'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

function setNarrow(narrow: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: narrow && query.includes('max-width'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

describe('esqueleto de la aplicación', () => {
  beforeEach(() => {
    setNarrow(false)
    useProgressStore.getState().resetProgress()
    useSettingsStore.setState({ noLocks: false, presenter: false, largeText: false })
  })

  it('muestra el nombre, el autor y el pie de página persistente', () => {
    renderAt('/')
    expect(screen.getByRole('heading', { level: 1, name: 'Vite Explorer' })).toBeInTheDocument()
    expect(screen.getByText('Creado por Daniel Roselló')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      'Vite Explorer · Creado por Daniel Roselló',
    )
  })

  it('muestra los cuatro paneles en escritorio, con terminal y vista previa marcadas como simuladas', () => {
    renderAt('/leccion/1')
    for (const name of ['Explicación', 'Proyecto', 'Terminal', 'Vista previa']) {
      expect(screen.getByRole('region', { name })).toBeInTheDocument()
    }
    expect(screen.getAllByText('Simulado')).toHaveLength(2)
  })

  it('en pantalla estrecha los paneles pasan a pestañas navegables con el teclado', async () => {
    setNarrow(true)
    const user = userEvent.setup()
    renderAt('/leccion/1')
    const tabs = screen.getAllByRole('tab')
    expect(tabs).toHaveLength(4)
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
    tabs[0]?.focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Proyecto' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Proyecto' })).toHaveFocus()
  })

  it('bloquea una lección hasta superar la anterior y la barra de progreso avanza', async () => {
    const user = userEvent.setup()
    const router = renderAt('/leccion/2')
    expect(screen.getByRole('heading', { name: /Lección 2 bloqueada/ })).toBeInTheDocument()

    await act(() => router.navigate('/leccion/1'))
    await user.click(screen.getByRole('button', { name: /Marcar como superada/ }))
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2')

    await user.click(screen.getByRole('button', { name: /Lección siguiente/ }))
    expect(
      screen.getByRole('heading', { level: 1, name: 'Requisitos y entorno' }),
    ).toBeInTheDocument()
  })

  it('Sin bloqueos abre cualquier lección', async () => {
    const user = userEvent.setup()
    renderAt('/leccion/30')
    expect(screen.getByRole('heading', { name: /bloqueada/ })).toBeInTheDocument()
    await user.click(screen.getByRole('switch', { name: 'Sin bloqueos' }))
    expect(
      screen.getByRole('heading', { level: 1, name: 'Variables de entorno' }),
    ).toBeInTheDocument()
  })

  it('el modo presentador muestra las notas y permite avanzar pasos con el teclado', async () => {
    const user = userEvent.setup()
    renderAt('/leccion/1')
    expect(screen.queryByRole('complementary', { name: 'Notas del presentador' })).toBeNull()

    await user.click(screen.getByRole('switch', { name: 'Presentador' }))
    const notes = screen.getByRole('complementary', { name: 'Notas del presentador' })
    expect(within(notes).getByText('Idea clave')).toBeInTheDocument()
    // El modo presentador incluye Sin bloqueos
    expect(screen.getByRole('switch', { name: 'Sin bloqueos' })).toHaveAttribute(
      'aria-checked',
      'true',
    )

    expect(screen.getByText('Paso 1 de 4')).toBeInTheDocument()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByText('Paso 2 de 4')).toBeInTheDocument()
  })

  it('una lección inexistente muestra un mensaje amable', () => {
    renderAt('/leccion/99')
    expect(screen.getByRole('heading', { name: 'Esa lección no existe' })).toBeInTheDocument()
  })
})
