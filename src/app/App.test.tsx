import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useDraftsStore } from '../store/lessonDrafts'
import { useProjectStore } from '../store/project'
import { useProgressStore } from '../store/progress'
import { useSettingsStore } from '../store/settings'
import { routes } from './router'

async function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  // Las lecciones se cargan bajo demanda (lazy)
  await waitFor(() => expect(router.state.initialized).toBe(true), { timeout: 5000 })
  await screen.findByRole('contentinfo', {}, { timeout: 5000 })
  await waitFor(() => expect(screen.queryByText('Cargando la lección…')).toBeNull(), {
    timeout: 5000,
  })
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
    useDraftsStore.getState().clearAll()
    useSettingsStore.setState({ noLocks: false, presenter: false, largeText: false })
  })

  it('muestra el nombre, el autor y el pie de página persistente', async () => {
    await renderAt('/')
    expect(screen.getByRole('heading', { level: 1, name: 'ViteLab' })).toBeInTheDocument()
    expect(screen.getByText('Aprende. Programa. Construye.')).toBeInTheDocument()
    expect(screen.getByText('Creado por Daniel Roselló')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toHaveTextContent('ViteLab · Creado por Daniel Roselló')
  })

  it('muestra los cuatro paneles en escritorio, con terminal y vista previa marcadas como simuladas', async () => {
    await renderAt('/leccion/1')
    for (const name of ['Explicación', 'Proyecto', 'Terminal', 'Vista previa']) {
      expect(screen.getByRole('region', { name })).toBeInTheDocument()
    }
    expect(screen.getAllByText('Simulado')).toHaveLength(2)
  })

  it('en pantalla estrecha los paneles pasan a pestañas navegables con el teclado', async () => {
    setNarrow(true)
    const user = userEvent.setup()
    await renderAt('/leccion/1')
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
    const router = await renderAt('/leccion/2')
    expect(screen.getByRole('heading', { name: /Lección 2 bloqueada/ })).toBeInTheDocument()

    await act(() => router.navigate('/leccion/1'))
    act(() => useProgressStore.getState().completeLesson(1))
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2')

    await user.click(screen.getByRole('button', { name: /Lección siguiente/ }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Requisitos y entorno' }),
    ).toBeInTheDocument()
  })

  it('Sin bloqueos abre cualquier lección', async () => {
    const user = userEvent.setup()
    await renderAt('/leccion/30')
    expect(screen.getByRole('heading', { name: /bloqueada/ })).toBeInTheDocument()
    await user.click(screen.getByRole('switch', { name: 'Sin bloqueos' }))
    expect(
      screen.getByRole('heading', { level: 1, name: 'Variables de entorno' }),
    ).toBeInTheDocument()
  })

  it('el modo presentador muestra las notas y permite avanzar pasos con el teclado', async () => {
    const user = userEvent.setup()
    await renderAt('/leccion/1')
    expect(screen.queryByRole('complementary', { name: 'Notas del presentador' })).toBeNull()

    await user.click(screen.getByRole('switch', { name: 'Presentador' }))
    const notes = screen.getByRole('complementary', { name: 'Notas del presentador' })
    expect(within(notes).getByText('Idea clave')).toBeInTheDocument()
    // El modo presentador incluye Sin bloqueos
    expect(screen.getByRole('switch', { name: 'Sin bloqueos' })).toHaveAttribute(
      'aria-checked',
      'true',
    )

    expect(screen.getByText('Paso 1 de 5')).toBeInTheDocument()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByText('Paso 2 de 5')).toBeInTheDocument()
  })

  it('ciclo completo de una lección (la 3): terminal, reto, verificación y desbloqueo', async () => {
    const user = userEvent.setup()
    useSettingsStore.setState({ noLocks: true })
    await renderAt('/leccion/3')
    const terminal = screen.getByRole('textbox', { name: '~ $' })
    for (const cmd of [
      'npm create vite@latest mi-web -- --template vanilla',
      'cd mi-web',
      'npm install',
      'npm run dev',
    ]) {
      await user.type(terminal, `${cmd}{Enter}`)
    }
    // El árbol muestra los archivos nuevos y la vista previa el servidor de desarrollo
    expect(screen.getByRole('treeitem', { name: /index\.html/ })).toHaveTextContent('nuevo')
    expect(screen.getByTitle('Vista previa del proyecto')).toBeInTheDocument()
    expect(screen.getByText('http://localhost:5173/')).toBeInTheDocument()

    for (let i = 0; i < 3; i++)
      await user.click(screen.getByRole('button', { name: 'Siguiente →' }))
    await user.click(screen.getByRole('button', { name: 'Comprobar' }))
    expect(screen.getByText(/¡Correcto! A la primera/)).toBeInTheDocument()

    for (const answer of [
      'En la raíz del proyecto',
      'No funciona: antes hay que entrar en la carpeta (cd mi-web) e instalar (npm install)',
      'node_modules/ y package-lock.json',
    ]) {
      await user.click(screen.getByRole('radio', { name: answer }))
      await user.click(screen.getByRole('button', { name: 'Comprobar respuesta' }))
      const next = screen.queryByRole('button', { name: 'Siguiente pregunta →' })
      if (next) await user.click(next)
    }

    expect(screen.getByText(/Misión completada/)).toBeInTheDocument()
    expect(useProgressStore.getState().completed).toEqual([3])
    expect(useProgressStore.getState().metrics['3']?.attempts).toBe(4)
    expect(screen.getByRole('link', { name: /Desbloqueada: lección 4/ })).toBeInTheDocument()
  })

  it('tres fallos muestran las pistas y la solución, y la lección queda para repasar', async () => {
    const user = userEvent.setup()
    useSettingsStore.setState({ noLocks: true })
    await renderAt('/leccion/3')
    for (let i = 0; i < 3; i++)
      await user.click(screen.getByRole('button', { name: 'Siguiente →' }))
    for (let i = 0; i < 3; i++) await user.click(screen.getByRole('button', { name: 'Comprobar' }))
    expect(screen.getByText(/Pista 3:/)).toBeInTheDocument()
    expect(screen.getByText(/Solución razonada:/)).toBeInTheDocument()
    expect(useProgressStore.getState().metrics['3']?.hintsUsed).toBe(3)
  })

  it('el panel Proyecto crea, mueve y borra archivos (lección 4)', async () => {
    const user = userEvent.setup()
    useSettingsStore.setState({ noLocks: true })
    await renderAt('/leccion/4')
    await user.click(screen.getByRole('treeitem', { name: /counter\.js/ }))
    await user.click(screen.getByRole('button', { name: 'Borrar' }))
    await user.click(screen.getByRole('button', { name: 'Sí, borrar' }))
    expect(screen.queryByRole('treeitem', { name: /counter\.js/ })).toBeNull()

    await user.click(screen.getByRole('treeitem', { name: /main\.js/ }))
    await user.click(screen.getByRole('button', { name: 'Mover o renombrar' }))
    const input = screen.getByLabelText('Nueva ruta')
    await user.clear(input)
    await user.type(input, 'src/js/main.js{Enter}')
    expect(useProjectStore.getState().vfs['src/js/main.js']).toBeDefined()

    await user.click(screen.getByRole('button', { name: '+ Carpeta' }))
    const dir = screen.getByLabelText('Ruta de la carpeta nueva')
    // Propone la carpeta del archivo seleccionado
    expect(dir).toHaveValue('src/js/')
    await user.clear(dir)
    await user.type(dir, 'index.html{Enter}')
    expect(screen.getByRole('alert')).toHaveTextContent('Ya existe')
  })

  it('recuerda lo hecho en una lección al salir y volver', async () => {
    const user = userEvent.setup()
    useSettingsStore.setState({ noLocks: true })
    const router = await renderAt('/leccion/3')
    await user.type(
      screen.getByRole('textbox', { name: '~ $' }),
      'npm create vite@latest mi-web{Enter}',
    )
    await user.click(screen.getByRole('button', { name: 'Siguiente →' }))
    expect(screen.getByText('Paso 2 de 4')).toBeInTheDocument()

    await act(() => router.navigate('/leccion/4'))
    await act(() => router.navigate('/leccion/3'))
    expect(await screen.findByText('Paso 2 de 4')).toBeInTheDocument()
    expect(screen.getByText(/Continúas donde lo dejaste/)).toBeInTheDocument()
    expect(useProjectStore.getState().history).toEqual(['npm create vite@latest mi-web'])
    expect(screen.getByRole('treeitem', { name: /index\.html/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Empezar la lección desde cero' }))
    expect(screen.getByText('Paso 1 de 4')).toBeInTheDocument()
    expect(useProjectStore.getState().history).toEqual([])
  })

  it('descarta lo guardado si el contenido de la lección ha cambiado', async () => {
    useSettingsStore.setState({ noLocks: true })
    useDraftsStore.setState({ drafts: { '3': { version: 'antigua', step: 2 } } })
    await renderAt('/leccion/3')
    expect(screen.getByText('Paso 1 de 4')).toBeInTheDocument()
    expect(screen.queryByText(/Continúas donde lo dejaste/)).not.toBeInTheDocument()
  })

  it('una lección inexistente muestra un mensaje amable', async () => {
    await renderAt('/leccion/99')
    expect(screen.getByRole('heading', { name: 'Esa lección no existe' })).toBeInTheDocument()
  })

  it('la timeline recorre el proyecto con el teclado', async () => {
    const user = userEvent.setup()
    await renderAt('/timeline')
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Proyecto recién creado' }),
    ).toBeInTheDocument()
    const stops = screen.getByRole('list', { name: 'Paradas del proyecto' })
    within(stops).getAllByRole('button')[0]?.focus()
    await user.keyboard('{End}')
    expect(screen.getByRole('heading', { level: 2, name: 'Proyecto final' })).toBeInTheDocument()
    expect(within(stops).getByRole('button', { name: /Proyecto final/ })).toHaveFocus()
    expect(screen.getByText(/Cambios desde la lección 45/)).toBeInTheDocument()
    expect(screen.getAllByText('contacto.html').length).toBeGreaterThan(0)
  })

  it('el enlace para saltar al contenido mueve el foco sin cambiar de página', async () => {
    const user = userEvent.setup()
    const router = await renderAt('/fases')
    await user.click(screen.getByRole('link', { name: 'Saltar al contenido' }))
    expect(screen.getByRole('main')).toHaveFocus()
    expect(router.state.location.pathname).toBe('/fases')
  })
})
