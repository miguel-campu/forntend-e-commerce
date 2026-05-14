import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useLogin, useRegister, useLogout } from '@/hooks/useAuth'
import { authService } from '@/services/authService'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import React from 'react'

vi.mock('@/services/authService', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  },
}))

vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn(),
}))

vi.mock('react-router-dom', () => ({
  useNavigate: vi.fn(),
}))

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  return ({ children }: { children: ReactNode }) => (
    React.createElement(QueryClientProvider, { client: queryClient }, children)
  )
}

describe('useAuth hooks', () => {
  const setAuth = vi.fn()
  const clearAuth = vi.fn()
  const navigate = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useAuthStore).mockReturnValue({ setAuth, clearAuth } as any)
    vi.mocked(useNavigate).mockReturnValue(navigate)
  })

  describe('useLogin', () => {
    it('should login and navigate to dashboard', async () => {
      const mockResponse = { user: { id: '1', name: 'User' }, token: 'token' }
      vi.mocked(authService.login).mockResolvedValueOnce(mockResponse as any)

      const { result } = renderHook(() => useLogin(), { wrapper: createWrapper() })

      result.current.mutate({ email: 'test@example.com', password: 'password' })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(authService.login).toHaveBeenCalled()
      expect(setAuth).toHaveBeenCalledWith(mockResponse.user, mockResponse.token)
      expect(navigate).toHaveBeenCalledWith('/dashboard')
    })
  })

  describe('useRegister', () => {
    it('should register and navigate to dashboard', async () => {
      const mockResponse = { user: { id: '1', name: 'User' }, token: 'token' }
      vi.mocked(authService.register).mockResolvedValueOnce(mockResponse as any)

      const { result } = renderHook(() => useRegister(), { wrapper: createWrapper() })

      result.current.mutate({ email: 'test@example.com', password: 'password', name: 'User' } as any)

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(authService.register).toHaveBeenCalled()
      expect(setAuth).toHaveBeenCalledWith(mockResponse.user, mockResponse.token)
      expect(navigate).toHaveBeenCalledWith('/dashboard')
    })
  })

  describe('useLogout', () => {
    it('should logout and navigate to login', async () => {
      vi.mocked(authService.logout).mockResolvedValueOnce(undefined)

      const { result } = renderHook(() => useLogout(), { wrapper: createWrapper() })

      result.current.mutate()

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(authService.logout).toHaveBeenCalled()
      expect(clearAuth).toHaveBeenCalled()
      expect(navigate).toHaveBeenCalledWith('/login')
    })
  })
})
