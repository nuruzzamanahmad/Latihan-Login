const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const LETTER_REGEX = /[A-Za-z]/
const NUMBER_REGEX = /\d/
const SYMBOL_REGEX = /[^A-Za-z0-9\s]/
const textEncoder = new TextEncoder()

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase()
}

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(normalizeEmail(value))
}

export function validateEmail(value: string): string | undefined {
  const normalized = normalizeEmail(value)

  if (!normalized) {
    return 'Email wajib diisi.'
  }

  if (normalized.length > 255) {
    return 'Email maksimal 255 karakter.'
  }

  if (!EMAIL_REGEX.test(normalized)) {
    return 'Format email tidak valid. Contoh: nama@gmail.com atau nama@perusahaan.com'
  }

  return undefined
}

export function validateFullName(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) {
    return 'Nama lengkap wajib diisi.'
  }
  if (trimmed.length < 2) {
    return 'Nama lengkap minimal 2 karakter.'
  }
  if (trimmed.length > 100) {
    return 'Nama lengkap maksimal 100 karakter.'
  }
  return undefined
}

export function validateRegisterPassword(password: string): string | undefined {
  if (password.length === 0) {
    return 'Kata sandi wajib diisi.'
  }
  if (password.length < 8) {
    return 'Kata sandi minimal 8 karakter.'
  }
  if (password.length > 72) {
    return 'Kata sandi maksimal 72 karakter.'
  }
  if (textEncoder.encode(password).length > 72) {
    return 'Kata sandi maksimal 72 byte.'
  }
  if (
    !LETTER_REGEX.test(password) ||
    !NUMBER_REGEX.test(password) ||
    !SYMBOL_REGEX.test(password)
  ) {
    return 'Kata sandi wajib mengandung kombinasi huruf, angka, dan simbol (contoh: !@#$%^&*).'
  }
  return undefined
}
