import axios, { isAxiosError } from 'axios'
import { useAuthStore } from '@/store/authStore'
import { APP_ROUTES } from '@/types/routes'

export const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (isAxiosError(error) && error.response?.status === 401) {
      // Don't redirect if we are already on login page or trying to login
      const isLoginRequest = error.config?.url?.includes('/auth/login')
      const isLoginPage = window.location.pathname === APP_ROUTES.LOGIN

      if (!isLoginRequest && !isLoginPage) {
        useAuthStore.getState().clearAuth()
        window.location.href = APP_ROUTES.LOGIN
      }
    }
    return Promise.reject(error instanceof Error ? error : new Error(String(error)))
  },
)
