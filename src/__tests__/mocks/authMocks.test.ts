import { describe, it, expect } from 'vitest'
import { MOCK_USERS } from '@/mocks/authMocks'

describe('MOCK_USERS', () => {
  it('contains at least 2 profiles', () => {
    expect(MOCK_USERS.length).toBeGreaterThanOrEqual(2)
  })

  it('every entry has required credentials fields', () => {
    MOCK_USERS.forEach(({ credentials }) => {
      expect(typeof credentials.email).toBe('string')
      expect(credentials.email.length).toBeGreaterThan(0)
      expect(typeof credentials.password).toBe('string')
      expect(credentials.password.length).toBeGreaterThanOrEqual(6)
    })
  })

  it('every entry has a valid AuthResponse shape', () => {
    MOCK_USERS.forEach(({ response }) => {
      expect(typeof response.token).toBe('string')
      expect(typeof response.refreshToken).toBe('string')
      expect(typeof response.user.id).toBe('string')
      expect(typeof response.user.name).toBe('string')
      expect(typeof response.user.email).toBe('string')
      expect(['admin', 'manager', 'viewer']).toContain(response.user.role)
    })
  })

  it('response email matches credentials email', () => {
    MOCK_USERS.forEach(({ credentials, response }) => {
      expect(response.user.email).toBe(credentials.email)
    })
  })

  const knownProfiles: Array<{ email: string; role: string }> = [
    { email: 'nates@mock.com',      role: 'admin'   },
    { email: 'miguecampo@mock.com', role: 'manager' },
  ]

  it.each(knownProfiles)('includes profile $email with role=$role', ({ email, role }) => {
    const found = MOCK_USERS.find((m) => m.credentials.email === email)
    expect(found).toBeDefined()
    expect(found?.response.user.role).toBe(role)
  })

  it('all tokens are unique', () => {
    const tokens = MOCK_USERS.map((m) => m.response.token)
    expect(new Set(tokens).size).toBe(tokens.length)
  })
})
