import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { renderWithProviders } from '@/test/utils/renderWithProviders'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importActual) => {
  const actual = await importActual<typeof import('react-router-dom')>()
  return { ...actual, useNavigate: () => mockNavigate }
})

describe('NotFoundPage', () => {
  it('renders 404 heading', () => {
    renderWithProviders(<NotFoundPage />)
    expect(screen.getByText('404')).toBeInTheDocument()
  })

  it('renders descriptive text', () => {
    renderWithProviders(<NotFoundPage />)
    expect(screen.getByText('Página no encontrada')).toBeInTheDocument()
    expect(screen.getByText(/fue movida/i)).toBeInTheDocument()
  })

  it('renders back-to-dashboard button', () => {
    renderWithProviders(<NotFoundPage />)
    expect(screen.getByRole('button', { name: /volver al dashboard/i })).toBeInTheDocument()
  })

  it('navigates to /dashboard on button click', async () => {
    renderWithProviders(<NotFoundPage />)
    await userEvent.click(screen.getByRole('button', { name: /volver al dashboard/i }))
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard')
  })
})
