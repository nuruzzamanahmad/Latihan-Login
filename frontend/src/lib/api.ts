import axios, { type AxiosRequestConfig } from 'axios'
import {
  AuthApiError,
  type AuthFieldErrorKey,
  type AuthFieldErrors,
} from '@/types/auth'

declare module 'axios' {
  export interface AxiosRequestConfig {
    skipUnauthorizedHandler?: boolean
  }
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: 'application/json',
  },
})

type UnauthorizedHandler = () => void

const AUTH_401_BYPASS_PATHS = [
  '/sanctum/csrf-cookie',
  '/api/user',
  '/api/login',
  '/api/register',
  '/api/forgot-password',
  '/api/reset-password',
  '/api/logout',
]

let unauthorizedHandler: UnauthorizedHandler | null = null
let isHandlingUnauthorized = false

export function registerUnauthorizedHandler(
  handler: UnauthorizedHandler
): () => void {
  unauthorizedHandler = handler

  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null
      isHandlingUnauthorized = false
    }
  }
}

export function resetUnauthorizedGuard(): void {
  isHandlingUnauthorized = false
}

function normalizeRequestPath(
  url: string | undefined,
  baseURL?: string
): string {
  if (!url) return ''
  try {
    const parsed = new URL(url, baseURL || 'http://localhost')
    return parsed.pathname.replace(/\/+$/, '') || '/'
  } catch {
    return url.split('?')[0].replace(/\/+$/, '') || '/'
  }
}

function shouldSkipUnauthorizedHandler(config?: AxiosRequestConfig): boolean {
  if (config?.skipUnauthorizedHandler) {
    return true
  }

  const pathname = normalizeRequestPath(config?.url, config?.baseURL)
  return AUTH_401_BYPASS_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  )
}

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !shouldSkipUnauthorizedHandler(error.config) &&
      unauthorizedHandler &&
      !isHandlingUnauthorized
    ) {
      isHandlingUnauthorized = true
      unauthorizedHandler()
    }

    return Promise.reject(error)
  }
)

const NETWORK_ERROR_MESSAGE =
  'Gagal terhubung ke server. Periksa koneksi Anda dan coba lagi.'

const STATUS_FALLBACK_MESSAGES: Record<number, string> = {
  401: 'Email atau kata sandi salah.',
  403: 'Akses ditolak.',
  419: 'Sesi keamanan kedaluwarsa. Silakan coba lagi.',
  429: 'Terlalu banyak percobaan. Silakan coba lagi dalam beberapa menit.',
  500: 'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.',
}

const FIELD_MAP: Record<string, AuthFieldErrorKey> = {
  name: 'name',
  email: 'email',
  password: 'password',
  password_confirmation: 'passwordConfirmation',
}

interface RawLaravelErrorBody {
  message?: unknown
  errors?: unknown
}

let inFlightCsrfRequest: Promise<void> | null = null

function hasXsrfTokenCookie(): boolean {
  if (typeof document === 'undefined') return false
  return document.cookie
    .split(';')
    .some((cookie) => cookie.trim().startsWith('XSRF-TOKEN='))
}

export async function fetchCsrfCookie(): Promise<void> {
  if (!inFlightCsrfRequest) {
    inFlightCsrfRequest = api
      .get('/sanctum/csrf-cookie')
      .then(() => undefined)
      .catch((error: unknown) => {
        throw toAuthApiError(error)
      })
      .finally(() => {
        inFlightCsrfRequest = null
      })
  }

  return inFlightCsrfRequest
}

export async function ensureCsrfCookie(): Promise<void> {
  if (hasXsrfTokenCookie()) {
    return
  }

  await fetchCsrfCookie()
}

function mapFieldErrors(rawErrors: unknown): AuthFieldErrors | undefined {
  if (!rawErrors || typeof rawErrors !== 'object') {
    return undefined
  }

  const mapped: AuthFieldErrors = {}
  const entries = Object.entries(rawErrors as Record<string, unknown>)

  for (const [key, value] of entries) {
    const targetKey = FIELD_MAP[key]
    if (!targetKey || !Array.isArray(value)) {
      continue
    }

    const firstMessage = value[0]
    if (typeof firstMessage === 'string' && firstMessage.trim().length > 0) {
      mapped[targetKey] = firstMessage
    }
  }

  return Object.keys(mapped).length > 0 ? mapped : undefined
}

export function toAuthApiError(error: unknown): AuthApiError {
  if (error instanceof AuthApiError) {
    return error
  }

  if (axios.isAxiosError<RawLaravelErrorBody>(error)) {
    if (!error.response) {
      return new AuthApiError({
        status: 0,
        message: NETWORK_ERROR_MESSAGE,
      })
    }

    const { status, data } = error.response
    const rawMessage =
      data && typeof data === 'object' ? data.message : undefined
    const message =
      typeof rawMessage === 'string' && rawMessage.trim().length > 0
        ? rawMessage
        : STATUS_FALLBACK_MESSAGES[status] ??
          'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.'

    const fieldErrors =
      data && typeof data === 'object' ? mapFieldErrors(data.errors) : undefined

    return new AuthApiError({
      status,
      message,
      fieldErrors,
    })
  }

  return new AuthApiError({
    status: 0,
    message: NETWORK_ERROR_MESSAGE,
  })
}

export async function postWithCsrfRetry<TResponse>(
  url: string,
  data?: unknown
): Promise<TResponse> {
  await ensureCsrfCookie()

  try {
    const response = await api.post<TResponse>(url, data)
    return response.data
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.status === 419) {
      await fetchCsrfCookie()
      try {
        const retryResponse = await api.post<TResponse>(url, data)
        return retryResponse.data
      } catch (retryError: unknown) {
        throw toAuthApiError(retryError)
      }
    }

    throw toAuthApiError(error)
  }
}
