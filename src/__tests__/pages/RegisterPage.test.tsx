import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RegisterPage } from '@/pages/RegisterPage'
import { renderWithProviders } from '@/test/utils/renderWithProviders'
import { useRegister } from '@/hooks/useAuth'

vi.mock('@/hooks/useAuth', () => ({
  useRegister: vi.fn(),
}))

const mutate = vi.fn()

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useRegister).mockReturnValue({
      mutate,
      isPending: false,
      isError: false,
      error: null,
    } as any)
  })

  it('renders correctly', () => {
    renderWithProviders(<RegisterPage />)
    expect(screen.getByText('Crear cuenta')).toBeInTheDocument()
    expect(screen.getByLabelText(/nombre completo/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument()
  })

  it('toggles password visibility', async () => {
    renderWithProviders(<RegisterPage />)
    const passwordInput = screen.getByLabelText(/contraseña/i)
    expect(passwordInput).toHaveAttribute('type', 'password')

    const toggleButton = screen.getByRole('button', { name: /toggle password visibility/i })
    await userEvent.click(toggleButton)
    expect(passwordInput).toHaveAttribute('type', 'text')
  })

  it('submits form with valid data', async () => {
    renderWithProviders(<RegisterPage />)
    
    await userEvent.type(screen.getByLabelText(/nombre completo/i), 'Jane Doe')
    await userEvent.type(screen.getByLabelText(/email/i), 'jane@example.com')
    await userEvent.type(screen.getByLabelText(/contraseña/i), 'password123')
    
    await userEvent.click(screen.getByRole('button', { name: /registrarse/i }))

    expect(mutate).toHaveBeenCalledWith({
      full_name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'password123',
    })
  })

  it('shows validation errors', async () => {
    renderWithProviders(<RegisterPage />)
    
    await userEvent.click(screen.getByRole('button', { name: /registrarse/i }))

    expect(await screen.findByText(/el nombre debe tener al menos 3 caracteres/i)).toBeInTheDocument()
    expect(await screen.findByText(/email inválido/i)).toBeInTheDocument()
    expect(await screen.findByText(/la contraseña debe tener al menos 6 caracteres/i)).toBeInTheDocument()
  })

  it('shows error alert on registration failure', () => {
    vi.mocked(useRegister).mockReturnValue({
      mutate,
      isPending: false,
      isError: true,
      error: new Error('Email already exists'),
    } as any)

    renderWithProviders(<RegisterPage />)
    expect(screen.getByText('Email already exists')).toBeInTheDocument()
  })
})
