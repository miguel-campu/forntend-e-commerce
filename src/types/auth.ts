export type UserRole = 'admin' | 'manager' | 'viewer' | 'user'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  avatarUrl?: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  email: string
  password: string
  full_name: string
}

export interface AuthResponse {
  user: User
  token: string
  refreshToken: string
}
