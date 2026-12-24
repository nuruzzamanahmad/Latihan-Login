import { useState, type FormEvent } from 'react'
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/contexts/AuthContext'
import { AuthLayout } from '@/layouts/AuthLayout'
import {
  normalizeEmail,
  validateEmail,
  validateFullName,
  validateRegisterPassword,
} from '@/lib/validation'
import { AuthApiError } from '@/types/auth'

interface RegisterFieldErrors {
  name?: string
  email?: string
  password?: string
  passwordConfirmation?: string
}

export function RegisterPage() {
  const navigate = useNavigate()
  const { register, checkSession } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({})
  const [generalError, setGeneralError] = useState<string | null>(null)

  function validate(): RegisterFieldErrors {
    const errors: RegisterFieldErrors = {}

    const nameError = validateFullName(name)
    if (nameError) errors.name = nameError

    const emailError = validateEmail(email)
    if (emailError) errors.email = emailError

    // Kata sandi tidak di-trim
    const passwordError = validateRegisterPassword(password)
    if (passwordError) errors.password = passwordError

    if (passwordConfirmation.length === 0) {
      errors.passwordConfirmation = 'Konfirmasi kata sandi wajib diisi.'
    } else if (passwordConfirmation !== password) {
      errors.passwordConfirmation = 'Konfirmasi kata sandi tidak cocok.'
    }

    return errors
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    setGeneralError(null)
    const errors = validate()
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      return
    }

    const normalizedName = name.trim()
    const normalizedEmail = normalizeEmail(email)
    setName(normalizedName)
    setEmail(normalizedEmail)
    setIsSubmitting(true)

    try {
      await register({
        name: normalizedName,
        email: normalizedEmail,
        password,
        passwordConfirmation,
      })
      navigate('/dashboard', { replace: true })
    } catch (error) {
      if (error instanceof AuthApiError) {
        if (error.status === 403) {
          const syncedUser = await checkSession()
          if (syncedUser) {
            navigate('/dashboard', { replace: true })
            return
          }
          setGeneralError(error.message)
        } else if (error.fieldErrors) {
          setFieldErrors(error.fieldErrors)
        } else {
          setGeneralError(error.message)
        }
      } else {
        setGeneralError(
          'Gagal terhubung ke server. Periksa koneksi Anda dan coba lagi.'
        )
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <div className="space-y-5">
        <header className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Daftar
          </h1>
          <p className="text-balance text-sm text-muted-foreground">
            Buat akun karyawan baru untuk mulai menggunakan HRM Sakma.
          </p>
        </header>

        {generalError && (
          <Alert variant="destructive" className="rounded-xl px-4 py-3">
            <AlertCircle className="size-4" aria-hidden="true" />
            <AlertDescription>{generalError}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Nama Lengkap */}
          <div className="space-y-1.5">
            <Label htmlFor="register-name">Nama Lengkap</Label>
            <Input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Masukkan nama lengkap"
              value={name}
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={
                fieldErrors.name ? 'register-name-error' : undefined
              }
              onChange={(event) => {
                setName(event.target.value)
                if (fieldErrors.name) {
                  setFieldErrors((prev) => ({ ...prev, name: undefined }))
                }
                if (generalError) setGeneralError(null)
              }}
              className="h-11 rounded-xl px-3.5"
            />
            {fieldErrors.name && (
              <p
                id="register-name-error"
                role="alert"
                className="text-xs text-destructive-text sm:text-sm"
              >
                {fieldErrors.name}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <Label htmlFor="register-email">Email</Label>
            <Input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="nama@perusahaan.com"
              value={email}
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={
                fieldErrors.email ? 'register-email-error' : undefined
              }
              onChange={(event) => {
                setEmail(event.target.value)
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }))
                }
                if (generalError) setGeneralError(null)
              }}
              className="h-11 rounded-xl px-3.5"
            />
            {fieldErrors.email && (
              <p
                id="register-email-error"
                role="alert"
                className="text-xs text-destructive-text sm:text-sm"
              >
                {fieldErrors.email}
              </p>
            )}
          </div>

          {/* Kata Sandi */}
          <div className="space-y-1.5">
            <Label htmlFor="register-password">Kata Sandi</Label>
            <div className="relative">
              <Input
                id="register-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Minimal 8 karakter"
                value={password}
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password
                    ? 'register-password-error'
                    : 'register-password-hint'
                }
                onChange={(event) => {
                  setPassword(event.target.value)
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }))
                  }
                  if (generalError) setGeneralError(null)
                }}
                className="h-11 rounded-xl pr-11 pl-3.5"
              />
              <button
                type="button"
                disabled={isSubmitting}
                aria-label={
                  showPassword
                    ? 'Sembunyikan kata sandi'
                    : 'Tampilkan kata sandi'
                }
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {fieldErrors.password ? (
              <p
                id="register-password-error"
                role="alert"
                className="text-xs text-destructive-text sm:text-sm"
              >
                {fieldErrors.password}
              </p>
            ) : (
              <p
                id="register-password-hint"
                className="text-xs text-muted-foreground"
              >
                8–72 karakter dengan kombinasi huruf, angka, dan simbol.
              </p>
            )}
          </div>

          {/* Konfirmasi Kata Sandi */}
          <div className="space-y-1.5">
            <Label htmlFor="register-password-confirm">
              Konfirmasi Kata Sandi
            </Label>
            <div className="relative">
              <Input
                id="register-password-confirm"
                name="passwordConfirmation"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Ulangi kata sandi"
                value={passwordConfirmation}
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.passwordConfirmation)}
                aria-describedby={
                  fieldErrors.passwordConfirmation
                    ? 'register-password-confirm-error'
                    : undefined
                }
                onChange={(event) => {
                  setPasswordConfirmation(event.target.value)
                  if (fieldErrors.passwordConfirmation) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      passwordConfirmation: undefined,
                    }))
                  }
                  if (generalError) setGeneralError(null)
                }}
                className="h-11 rounded-xl pr-11 pl-3.5"
              />
              <button
                type="button"
                disabled={isSubmitting}
                aria-label={
                  showConfirmPassword
                    ? 'Sembunyikan konfirmasi kata sandi'
                    : 'Tampilkan konfirmasi kata sandi'
                }
                aria-pressed={showConfirmPassword}
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                {showConfirmPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {fieldErrors.passwordConfirmation && (
              <p
                id="register-password-confirm-error"
                role="alert"
                className="text-xs text-destructive-text sm:text-sm"
              >
                {fieldErrors.passwordConfirmation}
              </p>
            )}
          </div>

          {/* Tombol Utama */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 h-11 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>Memproses...</span>
              </>
            ) : (
              'Daftar'
            )}
          </Button>
        </form>

        {/* Tautan Kembali ke Masuk */}
        <p className="border-t border-border pt-4 text-center text-sm text-muted-foreground">
          Sudah punya akun?{' '}
          <Link
            to="/login"
            className="rounded font-medium text-[#B794F4] underline-offset-4 transition-colors hover:text-[#C8A8F8] hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Masuk
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
