import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { HmrVsReload } from '../../components/visuals/HmrVsReload'
import { ModuleScale } from '../../components/visuals/ModuleScale'
import { evaluateChallenge } from '../../engine/evaluator/evaluator'
import { lesson01 } from './lesson-01'

describe('lección 1 · ¿Qué es Vite y por qué existe?', () => {
  it('el reto falla con el orden inicial y se supera con el correcto', () => {
    const c = lesson01.challenge
    if (c.type !== 'arrange') throw new Error('Se esperaba un reto de ordenar')
    expect(evaluateChallenge(c, { type: 'arrange', order: c.items }).correct).toBe(false)
    expect(evaluateChallenge(c, { type: 'arrange', order: c.correctOrder }).correct).toBe(true)
  })

  it('el deslizador muestra que Vite solo procesa lo que usa la página', () => {
    render(<ModuleScale />)
    expect(screen.getByRole('meter', { name: 'Vite (bajo demanda)' })).toHaveAttribute(
      'aria-valuenow',
      '20',
    )
    fireEvent.change(screen.getByRole('slider'), { target: { value: '1000' } })
    expect(screen.getByRole('meter', { name: 'Empaquetar todo' })).toHaveAttribute(
      'aria-valuenow',
      '1000',
    )
    expect(screen.getByRole('meter', { name: 'Vite (bajo demanda)' })).toHaveAttribute(
      'aria-valuenow',
      '20',
    )
  })

  it('con HMR lo escrito se conserva y con recarga completa se pierde', async () => {
    const user = userEvent.setup()
    render(<HmrVsReload />)
    const [reload, hmr] = screen.getAllByRole('textbox', { name: 'Tu nombre' })
    await user.type(reload!, 'Ana')
    await user.type(hmr!, 'Ana')
    await user.click(screen.getByRole('button', { name: /Cambiar el color/ }))
    expect(
      await screen.findByText(
        'La recarga borró lo escrito; con HMR sigue ahí.',
        {},
        { timeout: 3000 },
      ),
    ).toBeInTheDocument()
    const [after1, after2] = screen.getAllByRole('textbox', { name: 'Tu nombre' })
    expect(after1).toHaveValue('')
    expect(after2).toHaveValue('Ana')
  })
})
