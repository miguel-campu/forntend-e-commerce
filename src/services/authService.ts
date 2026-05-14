import { apiClient } from '@/lib/axios'
import type { AuthResponse, LoginCredentials, RegisterCredentials } from '@/types/auth'
import { MOCK_USERS } from '@/mocks/authMocks'

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    // Mock logic for demo users
    const mockUser = MOCK_USERS.find(u => u.credentials.email === credentials.email)
    if (mockUser) {
      return mockUser.response
    }

    const { data } = await apiClient.post<AuthResponse>('/auth/login', credentials)
    return data
  },

  register: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/auth/register', credentials)
    return data
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout')
  },

  refreshToken: async (refreshToken: string): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/auth/refresh', { refreshToken })
    return data
  },

  getAllUsers: async (): Promise<any[]> => {
    const { data } = await apiClient.get<any[]>('/users')
    return data
  },

  createUser: async (userData: any): Promise<any> => {
    const { data } = await apiClient.post<any>('/users', userData)
    return data
  },

  updateUser: async (id: string, userData: any): Promise<any> => {
    const { data } = await apiClient.put<any>(`/users/${id}`, userData)
    return data
  },

  deleteUser: async (id: string): Promise<void> => {
    await apiClient.delete(`/users/${id}`)
  },

  changePassword: async (id: string, password: string): Promise<void> => {
    await apiClient.patch(`/users/${id}/password`, { password })
  },
}
