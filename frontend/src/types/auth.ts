export type UserRole = 'Karyawan'

export interface User {
  name: string
  email: string
  role: UserRole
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

export interface AuthErrorResponse {
  status: number
  message: string
  fieldErrors?: Partial<Record<'name' | 'email' | 'password' | 'passwordConfirmation', string>>
}

export class AuthApiError extends Error {
  readonly status: number
  readonly fieldErrors?: AuthErrorResponse['fieldErrors']

  constructor({ status, message, fieldErrors }: AuthErrorResponse) {
    super(message)
    this.name = 'AuthApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'
