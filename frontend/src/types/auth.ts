export type UserRole = 'Karyawan'

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
}

export interface AuthUserResponse {
  user: User
  message?: string
}

export interface MessageResponse {
  message: string
}

export interface LoginPayload {
  email: string
  password: string
  remember: boolean
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  passwordConfirmation: string
}

export type AuthFieldErrorKey =
  | 'name'
  | 'email'
  | 'password'
  | 'passwordConfirmation'

export type AuthFieldErrors = Partial<Record<AuthFieldErrorKey, string>>

export interface AuthErrorResponse {
  status: number
  message: string
  fieldErrors?: AuthFieldErrors
}

export class AuthApiError extends Error {
  readonly status: number
  readonly fieldErrors?: AuthFieldErrors

  constructor({ status, message, fieldErrors }: AuthErrorResponse) {
    super(message)
    this.name = 'AuthApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'
