import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProfilePage } from '@/pages/ProfilePage'
import { renderWithProviders } from '@/test/utils/renderWithProviders'
import { useAuthStore } from '@/store/authStore'
import { authService } from '@/services/authService'

vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn(),
}))

vi.mock('@/services/authService', () => ({
  authService: {
    changePassword: vi.fn(),
  },
}))

const mockUser = {
  id: '1',
  name: 'John Doe',
  email: 'john@example.com',
  role: 'Admin',
}

describe('ProfilePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useAuthStore).mockReturnValue({
      user: mockUser,
    } as any)
  })

  it('renders user information', () => {
    renderWithProviders(<ProfilePage />)
    expect(screen.getByText('Mi Cuenta')).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre Completo')).toHaveValue(mockUser.name)
    expect(screen.getByLabelText('Correo Electrónico')).toHaveValue(mockUser.email)
  })

  it('toggles password visibility', async () => {
    renderWithProviders(<ProfilePage />)
    const passwordInput = screen.getByLabelText('Nueva Contraseña')
    expect(passwordInput).toHaveAttribute('type', 'password')

    const toggleButton = screen.getByRole('button', { name: /toggle password visibility/i })
    await userEvent.click(toggleButton)
    expect(passwordInput).toHaveAttribute('type', 'text')

    await userEvent.click(toggleButton)
    expect(passwordInput).toHaveAttribute('type', 'password')
  })

  it('shows error if password is too short', async () => {
    const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {})
    renderWithProviders(<ProfilePage />)
    
    await userEvent.type(screen.getByLabelText('Nueva Contraseña'), '123')
    await userEvent.type(screen.getByLabelText('Confirmar Nueva Contraseña'), '123')
    await userEvent.click(screen.getByRole('button', { name: /actualizar contraseña/i }))

    expect(alertMock).toHaveBeenCalledWith('La contraseña debe tener al menos 6 caracteres')
    alertMock.mockRestore()
  })

  it('shows error if passwords do not match', async () => {
    const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {})
    renderWithProviders(<ProfilePage />)
    
    await userEvent.type(screen.getByLabelText('Nueva Contraseña'), 'password123')
    await userEvent.type(screen.getByLabelText('Confirmar Nueva Contraseña'), 'password456')
    await userEvent.click(screen.getByRole('button', { name: /actualizar contraseña/i }))

    expect(alertMock).toHaveBeenCalledWith('Las contraseñas no coinciden')
    alertMock.mockRestore()
  })

  it('calls changePassword and shows success message on success', async () => {
    vi.mocked(authService.changePassword).mockResolvedValueOnce()
    renderWithProviders(<ProfilePage />)
    
    await userEvent.type(screen.getByLabelText('Nueva Contraseña'), 'newpassword123')
    await userEvent.type(screen.getByLabelText('Confirmar Nueva Contraseña'), 'newpassword123')
    await userEvent.click(screen.getByRole('button', { name: /actualizar contraseña/i }))

    expect(authService.changePassword).toHaveBeenCalledWith(mockUser.id, 'newpassword123')
    
    await waitFor(() => {
      expect(screen.getByText(/¡contraseña actualizada con éxito!/i)).toBeInTheDocument()
    })
  })

  it('shows error alert on changePassword failure', async () => {
    const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {})
    vi.mocked(authService.changePassword).mockRejectedValueOnce({
      response: { data: { error: 'Invalid password' } }
    })
    
    renderWithProviders(<ProfilePage />)
    
    await userEvent.type(screen.getByLabelText('Nueva Contraseña'), 'newpassword123')
    await userEvent.type(screen.getByLabelText('Confirmar Nueva Contraseña'), 'newpassword123')
    await userEvent.click(screen.getByRole('button', { name: /actualizar contraseña/i }))

    await waitFor(() => {
      expect(alertMock).toHaveBeenCalledWith('Error: Invalid password')
    })
    alertMock.mockRestore()
  })
})
