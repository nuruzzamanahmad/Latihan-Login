import { api, postWithCsrfRetry, toAuthApiError } from '@/lib/api'
import { normalizeEmail } from '@/lib/validation'
import type {
  AuthUserResponse,
  LoginPayload,
  MessageResponse,
  RegisterPayload,
  User,
} from '@/types/auth'

export const DEFAULT_FORGOT_PASSWORD_MESSAGE =
  'Jika email terdaftar, tautan atur ulang telah dikirim ke email Anda. Periksa kotak masuk atau folder spam.'

export const authService = {
  async getSession(): Promise<User | null> {
    try {
      const response = await api.get<AuthUserResponse>('/api/user')
      return response.data.user
    } catch (error: unknown) {
      const apiError = toAuthApiError(error)
      if (apiError.status === 401) {
        return null
      }
      throw apiError
    }
  },

  async login(payload: LoginPayload): Promise<User> {
    const data = await postWithCsrfRetry<AuthUserResponse>('/api/login', {
      email: normalizeEmail(payload.email),
      password: payload.password,
      remember: payload.remember,
    })

    return data.user
  },

  async register(payload: RegisterPayload): Promise<User> {
    const data = await postWithCsrfRetry<AuthUserResponse>('/api/register', {
      name: payload.name.trim(),
      email: normalizeEmail(payload.email),
      password: payload.password,
      password_confirmation: payload.passwordConfirmation,
    })

    return data.user
  },

  async requestPasswordReset(email: string): Promise<string> {
    const data = await postWithCsrfRetry<MessageResponse>(
      '/api/forgot-password',
      {
        email: normalizeEmail(email),
      }
    )

    return typeof data.message === 'string' && data.message.trim().length > 0
      ? data.message
      : DEFAULT_FORGOT_PASSWORD_MESSAGE
  },

  async logout(): Promise<void> {
    await postWithCsrfRetry<MessageResponse>('/api/logout')
  },
}
