import { useMutation, type UseMutationResult } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { authService } from '@/services/authService'
import { useAuthStore } from '@/store/authStore'
import { APP_ROUTES } from '@/types/routes'
import type { AuthResponse, LoginCredentials, RegisterCredentials } from '@/types/auth'

export function useLogin(): UseMutationResult<AuthResponse, Error, LoginCredentials> {
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (credentials: LoginCredentials): Promise<AuthResponse> =>
      authService.login(credentials),
    onSuccess: ({ user, token }: AuthResponse): void => {
      setAuth(user, token)
      navigate(APP_ROUTES.DASHBOARD)
    },
  })
}

export function useRegister(): UseMutationResult<AuthResponse, Error, RegisterCredentials> {
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (credentials: RegisterCredentials): Promise<AuthResponse> =>
      authService.register(credentials),
    onSuccess: ({ user, token }: AuthResponse): void => {
      setAuth(user, token)
      navigate(APP_ROUTES.DASHBOARD)
    },
  })
}

export function useLogout(): UseMutationResult<void, Error, void> {
  const { clearAuth } = useAuthStore()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (): Promise<void> => authService.logout(),
    onSettled: (): void => {
      clearAuth()
      navigate(APP_ROUTES.LOGIN)
    },
  })
}
