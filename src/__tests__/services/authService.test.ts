import { describe, it, expect, vi, beforeEach } from 'vitest'
import { authService } from '@/services/authService'

vi.mock('@/lib/axios', () => ({
  apiClient: {
    post: vi.fn().mockResolvedValue({ data: {} }),
    get: vi.fn().mockResolvedValue({ data: {} }),
    put: vi.fn().mockResolvedValue({ data: {} }),
    delete: vi.fn().mockResolvedValue({ data: {} }),
    patch: vi.fn().mockResolvedValue({ data: {} }),
  },
}))

import { apiClient } from '@/lib/axios'

const mockedPost = vi.mocked(apiClient.post)

beforeEach(() => {
  vi.clearAllMocks()
})

// ─── login — mock users ───────────────────────────────────────────────────────

describe('authService.login — mock credentials', () => {
  const mockProfiles: Array<{ email: string; name: string; role: string }> = [
    { email: 'nates@mock.com',      name: 'Nate S.',      role: 'admin'   },
    { email: 'miguecampo@mock.com', name: 'Miguel Campo',  role: 'manager' },
  ]

  it.each(mockProfiles)(
    'resolves mock response for $email without calling API',
    async ({ email, name, role }) => {
      const result = await authService.login({ email, password: 'mock123' })

      expect(result.user.email).toBe(email)
      expect(result.user.name).toBe(name)
      expect(result.user.role).toBe(role)
      expect(typeof result.token).toBe('string')
      expect(typeof result.refreshToken).toBe('string')
      expect(mockedPost).not.toHaveBeenCalled()
    },
  )

  it('does not call the API for any mock email', async () => {
    await authService.login({ email: 'nates@mock.com', password: 'anything' })
    await authService.login({ email: 'miguecampo@mock.com', password: 'anything' })
    expect(mockedPost).toHaveBeenCalledTimes(0)
  })
})

// ─── login — real API ─────────────────────────────────────────────────────────

describe('authService.login — real API', () => {
  const unknownEmails: Array<{ email: string }> = [
    { email: 'real@company.com'  },
    { email: 'user@example.org'  },
    { email: 'admin@backend.dev' },
  ]

  it.each(unknownEmails)(
    'calls POST /auth/login for unknown email $email',
    async ({ email }) => {
      const fakeResponse = {
        user: { id: 'r1', email, name: 'Real User', role: 'viewer' },
        token: 'real-token',
        refreshToken: 'real-refresh',
      }
      mockedPost.mockResolvedValueOnce({ data: fakeResponse })

      const result = await authService.login({ email, password: 'pass' })

      expect(mockedPost).toHaveBeenCalledWith('/auth/login', { email, password: 'pass' })
      expect(result.user.email).toBe(email)
    },
  )

  it('propagates API errors for unknown emails', async () => {
    mockedPost.mockRejectedValueOnce(new Error('Network error'))
    await expect(
      authService.login({ email: 'unknown@test.com', password: 'pass' })
    ).rejects.toThrow('Network error')
  })
})

// ─── logout ───────────────────────────────────────────────────────────────────

describe('authService.logout', () => {
  it('calls POST /auth/logout', async () => {
    mockedPost.mockResolvedValueOnce({})
    await authService.logout()
    expect(mockedPost).toHaveBeenCalledWith('/auth/logout')
  })
})

// ─── refreshToken ─────────────────────────────────────────────────────────────

describe('authService.refreshToken', () => {
  const refreshCases: Array<{ token: string }> = [
    { token: 'refresh-abc' },
    { token: 'refresh-xyz' },
  ]

  it.each(refreshCases)('calls POST /auth/refresh with token=$token', async ({ token }) => {
    const fakeResponse = {
      user: { id: '1', email: 'e@e.com', name: 'E', role: 'admin' },
      token: 'new-access',
      refreshToken: token,
    }
    mockedPost.mockResolvedValueOnce({ data: fakeResponse })

    const result = await authService.refreshToken(token)

    expect(mockedPost).toHaveBeenCalledWith('/auth/refresh', { refreshToken: token })
    expect(result.token).toBe('new-access')
  })
})
