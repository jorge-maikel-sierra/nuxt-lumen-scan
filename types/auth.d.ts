/**
 * Tipos relacionados con autenticación
 */

export interface User {
  id: string
  email: string
  fullName: string
  role?: string
  avatar?: string
  cedula?: string | null
  identificationType?: string | null
  phone?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  email: string
  password: string
  fullName: string
}

export interface AuthToken {
  type: string
  value: string
}

export interface AuthResponse {
  message?: string
  user: User
  token: string | AuthToken // Puede ser string o objeto { type, value }
  refreshToken?: string
}

export interface AuthState {
  user: User | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
}
