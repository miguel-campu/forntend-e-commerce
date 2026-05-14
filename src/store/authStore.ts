import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types/auth'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  setAuth: (user: User, token: string) => void
  clearAuth: () => void
  setAvatarUrl: (url: string) => void
}

type PersistedAuthState = Pick<AuthState, 'token' | 'user'>

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user: User, token: string): void => {
        set({ user, token, isAuthenticated: true })
      },
      clearAuth: (): void => {
        set({ user: null, token: null, isAuthenticated: false })
      },
      setAvatarUrl: (url: string): void => {
        set((state) => ({
          user: state.user !== null ? { ...state.user, avatarUrl: url } : null,
        }))
      },
    }),
    {
      name: 'auth-storage',
      onRehydrateStorage: () => (state) => {
        if (state && state.token && state.user) {
          state.isAuthenticated = true
        }
      },
      partialize: (state: AuthState): PersistedAuthState => ({
        token: state.token,
        user: state.user,
      }),
    },
  ),
)
