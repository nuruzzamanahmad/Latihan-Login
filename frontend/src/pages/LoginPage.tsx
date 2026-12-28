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
          const syncedUser = await checkSession({ silent: true })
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
      <div className="flex flex-1 flex-col justify-between gap-8">
        <div className="my-auto space-y-8 py-3 xl:space-y-10">
          <header className="space-y-1.5">
            <h1 className="text-[2.125rem] leading-tight font-bold tracking-tight text-white xl:text-[2.5rem]">
              Masuk
            </h1>
            <p className="text-balance text-sm font-medium text-white/70">
              Masukkan detail akun HRM Sakma Anda
            </p>
          </header>

          {generalError && (
            <Alert variant="destructive" className="rounded-xl px-4 py-3">
              <AlertCircle className="size-4" aria-hidden="true" />
              <AlertDescription>{generalError}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* Email — minimalis 1 baris */}
            <div className="space-y-1">
              <div className="relative">
                <Input
                  id="login-email"
                  name="email"
                  type="email"
                  variant="underline"
                  autoComplete="email"
                  placeholder=" "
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
                  className="peer"
                />
                <Label
                  htmlFor="login-email"
                  className="pointer-events-none absolute top-2 left-0 origin-left text-sm font-normal text-white/50 transition-all duration-150 peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-[#B794F4] peer-[:not(:placeholder-shown)]:-top-3.5 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-white/50 peer-[:-webkit-autofill]:-top-3.5 peer-[:-webkit-autofill]:text-xs"
                >
                  Email
                </Label>
              </div>
              {fieldErrors.email && (
                <p
                  id="login-email-error"
                  role="alert"
                  className="pt-1 text-xs text-destructive-text sm:text-sm"
                >
                  {fieldErrors.email}
                </p>
              )}
            </div>

            {/* Kata Sandi — minimalis 1 baris */}
            <div className="space-y-1 pt-1">
              <div className="relative">
                <Input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  variant="underline"
                  autoComplete="current-password"
                  placeholder=" "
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
                  className="peer pr-10"
                />
                <Label
                  htmlFor="login-password"
                  className="pointer-events-none absolute top-2 left-0 origin-left text-sm font-normal text-white/50 transition-all duration-150 peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-[#B794F4] peer-[:not(:placeholder-shown)]:-top-3.5 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-white/50 peer-[:-webkit-autofill]:-top-3.5 peer-[:-webkit-autofill]:text-xs"
                >
                  Kata Sandi
                </Label>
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
                  className="absolute top-1/2 right-0 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-white/50 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#9C6FE4] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {showPassword ? (
                    <EyeOff className="size-5" aria-hidden="true" />
                  ) : (
                    <Eye className="size-5" aria-hidden="true" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p
                  id="login-password-error"
                  role="alert"
                  className="pt-1 text-xs text-destructive-text sm:text-sm"
                >
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {/* Lupa kata sandi? di KIRI, Ingat saya subtle di KANAN */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
              <Link
                to="/forgot-password"
                className="rounded text-[13px] font-normal text-white/50 underline-offset-4 transition-colors hover:text-[#B794F4] hover:underline focus-visible:ring-2 focus-visible:ring-[#9C6FE4] focus-visible:outline-none sm:text-sm"
              >
                Lupa kata sandi?
              </Link>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="login-remember"
                  checked={remember}
                  disabled={isSubmitting}
                  onCheckedChange={(checked) => setRemember(Boolean(checked))}
                />
                <Label
                  htmlFor="login-remember"
                  className="cursor-pointer text-xs font-normal text-white/50 transition-colors hover:text-white/80 sm:text-[13px]"
                >
                  Ingat saya
                </Label>
              </div>
            </div>

            {/* Tombol Utama */}
            <div className="pt-3">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-10 w-full rounded-[10px] bg-[#9C6FE4] text-sm font-normal text-white shadow-none hover:bg-[#8B5CD6] xl:h-11 xl:rounded-[12px] xl:text-[15px]"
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
            </div>
          </form>
        </div>

        {/* Footer Horizontal di Bawah Panel Kiri */}
        <footer className="flex items-center gap-8 pt-2 sm:gap-10">
          <p className="text-[13px] font-normal text-white/50 sm:text-sm">
            Belum punya akun?
          </p>
          <Link
            to="/register"
            className={cn(
              buttonVariants({ variant: 'secondary' }),
              'h-9 shrink-0 rounded-[8px] border-0 bg-[#333437] px-5 text-[13px] font-normal text-white shadow-none hover:bg-[#3F4045] xl:h-10 xl:text-sm'
            )}
          >
            Daftar
          </Link>
        </footer>
      </div>
    </AuthLayout>
  )
}
