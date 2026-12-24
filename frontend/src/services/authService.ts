import {
  AuthApiError,
  type LoginPayload,
  type RegisterPayload,
  type User,
} from '@/types/auth'

const MOCK_DELAY_MS = 700
const SESSION_CHECK_DELAY_MS = 200

// Sesi sementara di memori selama integrasi backend belum aktif.
// Tidak menyimpan email atau kata sandi di localStorage.
let currentSessionUser: User | null = null

const MOCK_USER: User = {
  name: 'Budi Santoso',
  email: 'budi@sakma.id',
  role: 'Karyawan',
}

const MOCK_PASSWORD = 'Sakma123!'

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

function throwIfErrorScenario(normalizedEmail: string): void {
  if (normalizedEmail === 'rate@sakma.id') {
    throw new AuthApiError({
      status: 429,
      message: 'Terlalu banyak percobaan. Silakan coba lagi dalam beberapa menit.',
    })
  }

  if (normalizedEmail === 'server@sakma.id') {
    throw new AuthApiError({
      status: 500,
      message: 'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.',
    })
  }

  if (normalizedEmail === 'offline@sakma.id') {
    throw new AuthApiError({
      status: 0,
      message: 'Gagal terhubung ke server. Periksa koneksi Anda dan coba lagi.',
    })
  }
}

export const authService = {
  async getSession(): Promise<User | null> {
    await delay(SESSION_CHECK_DELAY_MS)
    return currentSessionUser ? { ...currentSessionUser } : null
  },

  async login(payload: LoginPayload): Promise<User> {
    await delay(MOCK_DELAY_MS)

    const normalizedEmail = payload.email.trim().toLowerCase()
    throwIfErrorScenario(normalizedEmail)

    if (normalizedEmail === MOCK_USER.email && payload.password === MOCK_PASSWORD) {
      currentSessionUser = { ...MOCK_USER }
      return { ...currentSessionUser }
    }

    throw new AuthApiError({
      status: 401,
      message: 'Email atau kata sandi salah.',
    })
  },

  async register(payload: RegisterPayload): Promise<User> {
    await delay(MOCK_DELAY_MS)

    const normalizedEmail = payload.email.trim().toLowerCase()
    const normalizedName = payload.name.trim()
    throwIfErrorScenario(normalizedEmail)

    if (normalizedEmail === MOCK_USER.email) {
      throw new AuthApiError({
        status: 409,
        message: 'Email sudah terdaftar. Gunakan email lain atau silakan masuk.',
        fieldErrors: {
          email: 'Email sudah terdaftar. Gunakan email lain atau silakan masuk.',
        },
      })
    }

    currentSessionUser = {
      name: normalizedName,
      email: normalizedEmail,
      role: 'Karyawan',
    }

    return { ...currentSessionUser }
  },

  async requestPasswordReset(_email: string): Promise<void> {
    await delay(MOCK_DELAY_MS)
    // Status sukses netral ditangani di Frontend agar tidak membocorkan
    // apakah email terdaftar atau tidak.
  },

  async logout(): Promise<void> {
    await delay(MOCK_DELAY_MS)

    if (currentSessionUser?.email === 'logout-fail@sakma.id') {
      throw new AuthApiError({
        status: 500,
        message: 'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.',
      })
    }

    currentSessionUser = null
  },
}
