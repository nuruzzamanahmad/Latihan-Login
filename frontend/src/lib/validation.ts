const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const LETTER_REGEX = /[A-Za-z]/
const NUMBER_REGEX = /\d/
const SYMBOL_REGEX = /[^A-Za-z0-9\s]/

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase()
}

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(normalizeEmail(value))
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
  if (
    !LETTER_REGEX.test(password) ||
    !NUMBER_REGEX.test(password) ||
    !SYMBOL_REGEX.test(password)
  ) {
    return 'Kata sandi wajib mengandung kombinasi huruf, angka, dan simbol (contoh: !@#$%^&*).'
  }
  return undefined
}
