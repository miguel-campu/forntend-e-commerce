import type { AuthResponse, LoginCredentials } from '@/types/auth'

interface MockUser {
  readonly credentials: LoginCredentials
  readonly response: AuthResponse
}

export const MOCK_USERS: readonly MockUser[] = [
  {
    credentials: { email: 'nates@mock.com', password: 'mock123' },
    response: {
      user: {
        id: 'mock-user-001',
        email: 'nates@mock.com',
        name: 'Nate S.',
        role: 'admin',
      },
      token: 'mock-jwt-token.nates.signature',
      refreshToken: 'mock-refresh-nates',
    },
  },
  {
    credentials: { email: 'miguecampo@mock.com', password: 'mock123' },
    response: {
      user: {
        id: 'mock-user-002',
        email: 'miguecampo@mock.com',
        name: 'Miguel Campo',
        role: 'manager',
      },
      token: 'mock-jwt-token.miguecampo.signature',
      refreshToken: 'mock-refresh-miguecampo',
    },
  },
]
