import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { LoadingState } from '@/components/common/LoadingState'
import { renderWithProviders } from '@/test/utils/renderWithProviders'

describe('LoadingState', () => {
  it('renders default message', () => {
    renderWithProviders(<LoadingState />)
    expect(screen.getByText('Cargando...')).toBeInTheDocument()
  })

  const messageCases: Array<{ message: string }> = [
    { message: 'Cargando datos...'     },
    { message: 'Por favor espera...'   },
    { message: 'Obteniendo productos'  },
    { message: 'Sincronizando...'      },
  ]

  it.each(messageCases)('renders custom message: $message', ({ message }) => {
    renderWithProviders(<LoadingState message={message} />)
    expect(screen.getByText(message)).toBeInTheDocument()
  })

  it('renders a progress indicator', () => {
    renderWithProviders(<LoadingState />)
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })
})
