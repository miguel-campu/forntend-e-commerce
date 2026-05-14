import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ErrorState } from '@/components/common/ErrorState'
import { renderWithProviders } from '@/test/utils/renderWithProviders'

describe('ErrorState', () => {
  it('renders default error message', () => {
    renderWithProviders(<ErrorState />)
    expect(screen.getByText('Ocurrió un error al cargar los datos')).toBeInTheDocument()
  })

  const messageCases: Array<{ message: string }> = [
    { message: 'Error de red'              },
    { message: 'Servicio no disponible'    },
    { message: 'Tiempo de espera agotado'  },
    { message: 'Error 500: Internal Server Error' },
  ]

  it.each(messageCases)('renders custom message: $message', ({ message }) => {
    renderWithProviders(<ErrorState message={message} />)
    expect(screen.getByText(message)).toBeInTheDocument()
  })

  it('does NOT render retry button when onRetry is omitted', () => {
    renderWithProviders(<ErrorState />)
    expect(screen.queryByRole('button', { name: /reintentar/i })).not.toBeInTheDocument()
  })

  it('renders retry button when onRetry is provided', () => {
    renderWithProviders(<ErrorState onRetry={vi.fn()} />)
    expect(screen.getByRole('button', { name: /reintentar/i })).toBeInTheDocument()
  })

  it('calls onRetry when retry button is clicked', async () => {
    const onRetry = vi.fn()
    const user = userEvent.setup()
    renderWithProviders(<ErrorState onRetry={onRetry} />)

    await user.click(screen.getByRole('button', { name: /reintentar/i }))

    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('retry button is clickable multiple times', async () => {
    const onRetry = vi.fn()
    const user = userEvent.setup()
    renderWithProviders(<ErrorState onRetry={onRetry} />)

    const btn = screen.getByRole('button', { name: /reintentar/i })
    await user.click(btn)
    await user.click(btn)
    await user.click(btn)

    expect(onRetry).toHaveBeenCalledTimes(3)
  })
})
