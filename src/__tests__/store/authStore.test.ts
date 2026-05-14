import { describe, it, expect, beforeEach } from 'vitest'
import { useAuthStore } from '@/store/authStore'
import type { User } from '@/types/auth'

const MOCK_USER: User = {
  id: 'test-001',
  email: 'test@example.com',
  name: 'Test User',
  role: 'admin',
}

const resetStore = (): void => {
  useAuthStore.setState({ user: null, token: null, isAuthenticated: false })
}

describe('authStore — initial state', () => {
  beforeEach(resetStore)

  it('user is null', () => {
    expect(useAuthStore.getState().user).toBeNull()
  })

  it('token is null', () => {
    expect(useAuthStore.getState().token).toBeNull()
  })

  it('isAuthenticated is false', () => {
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
  })
})

describe('authStore — setAuth', () => {
  beforeEach(resetStore)

  it('sets user and token', () => {
    useAuthStore.getState().setAuth(MOCK_USER, 'tok-123')
    const { user, token } = useAuthStore.getState()
    expect(user).toEqual(MOCK_USER)
    expect(token).toBe('tok-123')
  })

  it('sets isAuthenticated to true', () => {
    useAuthStore.getState().setAuth(MOCK_USER, 'tok-123')
    expect(useAuthStore.getState().isAuthenticated).toBe(true)
  })

  const roles: Array<{ role: User['role'] }> = [
    { role: 'admin'   },
    { role: 'manager' },
    { role: 'viewer'  },
  ]

  it.each(roles)('accepts role=$role', ({ role }) => {
    useAuthStore.getState().setAuth({ ...MOCK_USER, role }, 'token')
    expect(useAuthStore.getState().user?.role).toBe(role)
  })
})

describe('authStore — clearAuth', () => {
  beforeEach(() => {
    useAuthStore.getState().setAuth(MOCK_USER, 'tok-abc')
  })

  it('resets user to null', () => {
    useAuthStore.getState().clearAuth()
    expect(useAuthStore.getState().user).toBeNull()
  })

  it('resets token to null', () => {
    useAuthStore.getState().clearAuth()
    expect(useAuthStore.getState().token).toBeNull()
  })

  it('resets isAuthenticated to false', () => {
    useAuthStore.getState().clearAuth()
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
  })
})

describe('authStore — setAvatarUrl', () => {
  beforeEach(resetStore)

  it('updates avatarUrl when user is set', () => {
    useAuthStore.getState().setAuth(MOCK_USER, 'tok')
    useAuthStore.getState().setAvatarUrl('data:image/jpeg;base64,abc123')
    expect(useAuthStore.getState().user?.avatarUrl).toBe('data:image/jpeg;base64,abc123')
  })

  it('preserves all other user fields after update', () => {
    useAuthStore.getState().setAuth(MOCK_USER, 'tok')
    useAuthStore.getState().setAvatarUrl('data:image/png;base64,xyz')
    const { user } = useAuthStore.getState()
    expect(user?.id).toBe(MOCK_USER.id)
    expect(user?.email).toBe(MOCK_USER.email)
    expect(user?.name).toBe(MOCK_USER.name)
    expect(user?.role).toBe(MOCK_USER.role)
  })

  it('does nothing when user is null', () => {
    useAuthStore.getState().setAvatarUrl('should-be-ignored')
    expect(useAuthStore.getState().user).toBeNull()
  })

  const urlCases: Array<{ url: string }> = [
    { url: 'data:image/jpeg;base64,/9j/' },
    { url: 'data:image/png;base64,iVBOR' },
    { url: 'https://example.com/avatar.jpg' },
  ]

  it.each(urlCases)('stores url $url', ({ url }) => {
    useAuthStore.getState().setAuth(MOCK_USER, 'tok')
    useAuthStore.getState().setAvatarUrl(url)
    expect(useAuthStore.getState().user?.avatarUrl).toBe(url)
  })
})
