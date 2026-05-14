import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginPage } from '@/pages/LoginPage'
import { renderWithProviders } from '@/test/utils/renderWithProviders'

vi.mock('@/hooks/useAuth', () => ({
  useLogin: vi.fn(),
}))

import { useLogin } from '@/hooks/useAuth'

const mutate = vi.fn()

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(useLogin).mockReturnValue({
    mutate,
    isPending: false,
    isError: false,
  } as never)
})

// ─── static render ────────────────────────────────────────────────────────────

describe('LoginPage — static content', () => {
  it('renders the main heading', () => {
    renderWithProviders(<LoginPage />)
    expect(screen.getByText('Iniciar sesión')).toBeInTheDocument()
  })

  it('renders email and password fields', () => {
    renderWithProviders(<LoginPage />)
    expect(screen.getByLabelText(/correo electrónico/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument()
  })

  it('renders submit button', () => {
    renderWithProviders(<LoginPage />)
    expect(screen.getByRole('button', { name: /acceder/i })).toBeInTheDocument()
  })
})

// ─── demo credentials ────────────────────────────────────────────────────────

describe('LoginPage — demo credentials', () => {
  const demoCases = [
    { email: 'admin@tiendita.com', role: 'Admin' },
    { email: 'user@tiendita.com',  role: 'User'  },
  ]

  it.each(demoCases)('shows demo profile $email with role $role', ({ email, role }) => {
    renderWithProviders(<LoginPage />)
    expect(screen.getByText(email)).toBeInTheDocument()
    expect(screen.getByText(role)).toBeInTheDocument()
  })

  it('shows mock password hint', () => {
    renderWithProviders(<LoginPage />)
    expect(screen.getAllByText(/admin123/i).length).toBeGreaterThanOrEqual(1)
  })
})

// ─── error state ─────────────────────────────────────────────────────────────

describe('LoginPage — error state', () => {
  it('shows error alert when isError is true', () => {
    vi.mocked(useLogin).mockReturnValue({
      mutate,
      isPending: false,
      isError: true,
    } as never)
    renderWithProviders(<LoginPage />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText(/correo o contraseña inválidos/i)).toBeInTheDocument()
  })

  it('does not show error alert when isError is false', () => {
    renderWithProviders(<LoginPage />)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

// ─── password visibility toggle ──────────────────────────────────────────────

describe('LoginPage — password toggle', () => {
  it('starts with password hidden (type=password)', () => {
    renderWithProviders(<LoginPage />)
    expect(screen.getByLabelText(/contraseña/i)).toHaveAttribute('type', 'password')
  })

  it('shows password after clicking toggle button', async () => {
    renderWithProviders(<LoginPage />)
    const toggle = screen.getByLabelText(/toggle password visibility/i)
    await userEvent.click(toggle)
    expect(screen.getByLabelText(/contraseña/i)).toHaveAttribute('type', 'text')
  })
})

// ─── form submission ─────────────────────────────────────────────────────────

describe('LoginPage — form submission', () => {
  it('calls login.mutate with form values on submit', async () => {
    renderWithProviders(<LoginPage />)
    await userEvent.type(screen.getByLabelText(/correo electrónico/i), 'admin@tiendita.com')
    await userEvent.type(screen.getByLabelText(/contraseña/i), 'admin123')
    await userEvent.click(screen.getByRole('button', { name: /acceder/i }))
    expect(mutate).toHaveBeenCalledWith({ email: 'admin@tiendita.com', password: 'admin123' })
  })

  it('does not submit with invalid email', async () => {
    renderWithProviders(<LoginPage />)
    await userEvent.type(screen.getByLabelText(/correo electrónico/i), 'not-an-email')
    await userEvent.type(screen.getByLabelText(/contraseña/i), 'mock123')
    await userEvent.click(screen.getByRole('button', { name: /acceder/i }))
    expect(mutate).not.toHaveBeenCalled()
  })
})
