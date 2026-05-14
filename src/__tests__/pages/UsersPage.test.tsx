import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { UsersPage } from '@/pages/UsersPage'
import { renderWithProviders } from '@/test/utils/renderWithProviders'
import { useAuthStore } from '@/store/authStore'
import { authService } from '@/services/authService'

vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn(),
}))

vi.mock('@/services/authService', () => ({
  authService: {
    getAllUsers: vi.fn(),
    updateUser: vi.fn(),
    createUser: vi.fn(),
    deleteUser: vi.fn(),
  },
}))

const mockUsers = [
  { id: '1', name: 'Admin User', email: 'admin@tiendita.com', role: 'admin' },
  { id: '2', name: 'Regular User', email: 'user@tiendita.com', role: 'user' },
  { id: '3', name: 'Super Admin', email: 'superadmin@tiendita.com', role: 'admin' },
]

describe('UsersPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(authService.getAllUsers).mockResolvedValue(mockUsers)
  })

  it('shows access denied for non-admin users', () => {
    vi.mocked(useAuthStore).mockImplementation((selector: any) => selector({
      user: { id: '2', email: 'user@tiendita.com', role: 'user' },
    }))

    renderWithProviders(<UsersPage />)
    expect(screen.getByText(/no tienes permisos para acceder a esta sección/i)).toBeInTheDocument()
  })

  it('renders users list for admin users', async () => {
    vi.mocked(useAuthStore).mockImplementation((selector: any) => selector({
      user: { id: '1', email: 'admin@tiendita.com', role: 'admin' },
    }))

    renderWithProviders(<UsersPage />)
    
    await waitFor(() => {
      expect(screen.getByText('Admin User')).toBeInTheDocument()
      expect(screen.getByText('Regular User')).toBeInTheDocument()
    })
  })

  it('allows superadmin to open create user dialog', async () => {
    vi.mocked(useAuthStore).mockImplementation((selector: any) => selector({
      user: { id: '3', email: 'superadmin@tiendita.com', role: 'admin' },
    }))

    renderWithProviders(<UsersPage />)
    
    const addButton = await screen.findByRole('button', { name: /nuevo usuario/i })
    await userEvent.click(addButton)
    
    expect(screen.getByText(/crear cuenta/i)).toBeInTheDocument()
  })

  it('allows superadmin to delete a user', async () => {
    vi.mocked(useAuthStore).mockImplementation((selector: any) => selector({
      user: { id: '3', email: 'superadmin@tiendita.com', role: 'admin' },
    }))
    
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true)
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
    vi.mocked(authService.deleteUser).mockResolvedValueOnce()

    renderWithProviders(<UsersPage />)
    
    const userRow = await screen.findByText('Regular User')
    const row = userRow.closest('.MuiDataGrid-row')!
    const deleteButton = within(row as HTMLElement).getByTestId('DeleteIcon')
    
    await userEvent.click(deleteButton)
    
    expect(confirmSpy).toHaveBeenCalled()
    expect(authService.deleteUser).toHaveBeenCalledWith('2')
    
    await waitFor(() => {
        expect(alertSpy).toHaveBeenCalledWith('Usuario eliminado')
    })
    
    confirmSpy.mockRestore()
    alertSpy.mockRestore()
  })

  it('validates password length on create', async () => {
    vi.mocked(useAuthStore).mockImplementation((selector: any) => selector({
      user: { id: '3', email: 'superadmin@tiendita.com', role: 'admin' },
    }))
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})

    renderWithProviders(<UsersPage />)
    
    const addButton = await screen.findByRole('button', { name: /nuevo usuario/i })
    await userEvent.click(addButton)
    
    await userEvent.type(screen.getByLabelText(/contraseña/i), '123')
    await userEvent.click(screen.getByRole('button', { name: /crear usuario/i }))
    
    expect(alertSpy).toHaveBeenCalledWith('La contraseña debe tener al menos 6 caracteres')
    alertSpy.mockRestore()
  })

  it('allows superadmin to edit a user', async () => {
    vi.mocked(useAuthStore).mockImplementation((selector: any) => selector({
        user: { id: '3', email: 'superadmin@tiendita.com', role: 'admin' },
    }))
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
    vi.mocked(authService.updateUser).mockResolvedValueOnce({})

    renderWithProviders(<UsersPage />)
    
    const userRow = await screen.findByText('Regular User')
    const row = userRow.closest('.MuiDataGrid-row')!
    const editButton = within(row as HTMLElement).getByTestId('EditIcon')
    
    await userEvent.click(editButton)
    
    expect(screen.getByText(/editar perfil de usuario/i)).toBeInTheDocument()
    
    const nameField = screen.getByRole('textbox', { name: /nombre completo/i })
    await userEvent.clear(nameField)
    await userEvent.type(nameField, 'Updated Name')
    
    await userEvent.click(screen.getByRole('button', { name: /guardar cambios/i }))
    
    expect(authService.updateUser).toHaveBeenCalledWith('2', expect.objectContaining({
        name: 'Updated Name',
        role: 'user'
    }))

    await waitFor(() => {
        expect(alertSpy).toHaveBeenCalledWith('Usuario actualizado correctamente')
    })
    alertSpy.mockRestore()
  })
})
