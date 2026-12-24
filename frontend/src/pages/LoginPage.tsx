import { useState, type FormEvent } from 'react'
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/contexts/AuthContext'
import { AuthLayout } from '@/layouts/AuthLayout'
import { cn } from '@/lib/utils'
import { normalizeEmail, validateEmail } from '@/lib/validation'
import { AuthApiError } from '@/types/auth'

interface LoginFieldErrors {
  email?: string
  password?: string
}

export function LoginPage() {
  const navigate = useNavigate()
  const { login, checkSession } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({})
  const [generalError, setGeneralError] = useState<string | null>(null)

  function validate(): LoginFieldErrors {
    const errors: LoginFieldErrors = {}
    const emailError = validateEmail(email)
    if (emailError) {
      errors.email = emailError
    }

    // Kata sandi tidak di-trim dan tanpa aturan kompleksitas baru di halaman Login
    if (password.length === 0) {
      errors.password = 'Kata sandi wajib diisi.'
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

    const normalizedEmail = normalizeEmail(email)
    setEmail(normalizedEmail)
    setIsSubmitting(true)

    try {
      await login({
        email: normalizedEmail,
        password,
        remember,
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
          setFieldErrors({
            email: error.fieldErrors.email,
            password: error.fieldErrors.password,
          })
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
      <div className="space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Masuk
          </h1>
          <p className="text-balance text-sm text-muted-foreground">
            Masukkan email dan kata sandi Anda untuk mengakses HRM Sakma.
          </p>
        </header>

        {generalError && (
          <Alert variant="destructive" className="rounded-xl px-4 py-3">
            <AlertCircle className="size-4" aria-hidden="true" />
            <AlertDescription>{generalError}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="nama@perusahaan.com"
              value={email}
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={
                fieldErrors.email ? 'login-email-error' : undefined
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
                id="login-email-error"
                role="alert"
                className="text-xs text-destructive-text sm:text-sm"
              >
                {fieldErrors.email}
              </p>
            )}
          </div>

          {/* Kata Sandi */}
          <div className="space-y-2">
            <Label htmlFor="login-password">Kata Sandi</Label>
            <div className="relative">
              <Input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Masukkan kata sandi"
                value={password}
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password ? 'login-password-error' : undefined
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
            {fieldErrors.password && (
              <p
                id="login-password-error"
                role="alert"
                className="text-xs text-destructive-text sm:text-sm"
              >
                {fieldErrors.password}
              </p>
            )}
          </div>

          {/* Ingat saya & Lupa kata sandi */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Checkbox
                id="login-remember"
                checked={remember}
                disabled={isSubmitting}
                onCheckedChange={(checked) => setRemember(Boolean(checked))}
              />
              <Label
                htmlFor="login-remember"
                className="cursor-pointer text-sm font-normal text-muted-foreground hover:text-foreground"
              >
                Ingat saya
              </Label>
            </div>

            <Link
              to="/forgot-password"
              className="rounded text-sm font-medium text-[#B794F4] underline-offset-4 transition-colors hover:text-[#C8A8F8] hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Lupa kata sandi?
            </Link>
          </div>

          {/* Tombol Utama */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>Memproses...</span>
              </>
            ) : (
              'Masuk'
            )}
          </Button>
        </form>

        {/* Bagian Daftar */}
        <div className="space-y-3 border-t border-border pt-6">
          <p className="text-center text-sm text-muted-foreground">
            Belum memiliki akun HRM Sakma?
          </p>
          <Link
            to="/register"
            className={cn(
              buttonVariants({ variant: 'secondary' }),
              'h-11 w-full rounded-xl border border-border text-sm font-medium hover:bg-accent'
            )}
          >
            Daftar
          </Link>
        </div>
      </div>
    </AuthLayout>
  )
}
