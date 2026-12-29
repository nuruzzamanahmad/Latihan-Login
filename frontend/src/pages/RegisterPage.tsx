import { useState, type FormEvent } from 'react'
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/contexts/AuthContext'
import { AuthLayout } from '@/layouts/AuthLayout'
import { cn } from '@/lib/utils'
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
      errors.passwordConfirmation = 'Password confirmation is required.'
    } else if (passwordConfirmation !== password) {
      errors.passwordConfirmation = 'Passwords do not match.'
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
          const syncedUser = await checkSession({ silent: true })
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
          'Unable to connect to the server. Please check your connection and try again.'
        )
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout subtitle="Sign up to get started with Student Account">
      <div className="flex flex-1 flex-col justify-between gap-4">
        <div className="my-auto space-y-5 py-1 xl:space-y-6">
          <header className="space-y-1">
            <h1 className="text-[1.875rem] leading-tight font-bold tracking-tight text-white xl:text-[2.25rem]">
              Sign up to get started with Student Portal
            </h1>
            <p className="text-balance text-[13px] font-medium text-white/70 sm:text-sm">
              Create your new Student Account
            </p>
          </header>

          {generalError && (
            <Alert variant="destructive" className="rounded-xl px-4 py-2.5">
              <AlertCircle className="size-4" aria-hidden="true" />
              <AlertDescription>{generalError}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Nama Lengkap — minimalis 1 baris */}
            <div className="space-y-1">
              <div className="relative">
                <Input
                  id="register-name"
                  name="name"
                  type="text"
                  variant="underline"
                  autoComplete="name"
                  placeholder=" "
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
                  className="peer"
                />
                <Label
                  htmlFor="register-name"
                  className="pointer-events-none absolute top-2 left-0 origin-left text-sm font-normal text-white/50 transition-all duration-150 peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-[#B794F4] peer-[:not(:placeholder-shown)]:-top-3.5 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-white/50 peer-[:-webkit-autofill]:-top-3.5 peer-[:-webkit-autofill]:text-xs"
                >
                  Full Name
                </Label>
              </div>
              {fieldErrors.name && (
                <p
                  id="register-name-error"
                  role="alert"
                  className="pt-0.5 text-xs text-destructive-text"
                >
                  {fieldErrors.name}
                </p>
              )}
            </div>

            {/* Email — minimalis 1 baris */}
            <div className="space-y-1">
              <div className="relative">
                <Input
                  id="register-email"
                  name="email"
                  type="email"
                  variant="underline"
                  autoComplete="email"
                  placeholder=" "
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
                  className="peer"
                />
                <Label
                  htmlFor="register-email"
                  className="pointer-events-none absolute top-2 left-0 origin-left text-sm font-normal text-white/50 transition-all duration-150 peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-[#B794F4] peer-[:not(:placeholder-shown)]:-top-3.5 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-white/50 peer-[:-webkit-autofill]:-top-3.5 peer-[:-webkit-autofill]:text-xs"
                >
                  Email
                </Label>
              </div>
              {fieldErrors.email && (
                <p
                  id="register-email-error"
                  role="alert"
                  className="pt-0.5 text-xs text-destructive-text"
                >
                  {fieldErrors.email}
                </p>
              )}
            </div>

            {/* Kata Sandi — minimalis 1 baris */}
            <div className="space-y-1">
              <div className="relative">
                <Input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  variant="underline"
                  autoComplete="new-password"
                  placeholder=" "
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
                  className="peer pr-10"
                />
                <Label
                  htmlFor="register-password"
                  className="pointer-events-none absolute top-2 left-0 origin-left text-sm font-normal text-white/50 transition-all duration-150 peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-[#B794F4] peer-[:not(:placeholder-shown)]:-top-3.5 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-white/50 peer-[:-webkit-autofill]:-top-3.5 peer-[:-webkit-autofill]:text-xs"
                >
                  Password
                </Label>
                <button
                  type="button"
                  disabled={isSubmitting}
                  aria-label={
                    showPassword
                      ? 'Hide Password'
                      : 'Show Password'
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
              {fieldErrors.password ? (
                <p
                  id="register-password-error"
                  role="alert"
                  className="pt-0.5 text-xs text-destructive-text"
                >
                  {fieldErrors.password}
                </p>
              ) : (
                <p
                  id="register-password-hint"
                  className="pt-0.5 text-xs text-white/50"
                >
                  8–72 characters with letters, numbers, and symbols.
                </p>
              )}
            </div>

            {/* Konfirmasi Kata Sandi — minimalis 1 baris */}
            <div className="space-y-1">
              <div className="relative">
                <Input
                  id="register-password-confirm"
                  name="passwordConfirmation"
                  type={showConfirmPassword ? 'text' : 'password'}
                  variant="underline"
                  autoComplete="new-password"
                  placeholder=" "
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
                  className="peer pr-10"
                />
                <Label
                  htmlFor="register-password-confirm"
                  className="pointer-events-none absolute top-2 left-0 origin-left text-sm font-normal text-white/50 transition-all duration-150 peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-[#B794F4] peer-[:not(:placeholder-shown)]:-top-3.5 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-white/50 peer-[:-webkit-autofill]:-top-3.5 peer-[:-webkit-autofill]:text-xs"
                >
                  Confirm Password
                </Label>
                <button
                  type="button"
                  disabled={isSubmitting}
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                  aria-pressed={showConfirmPassword}
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute top-1/2 right-0 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-white/50 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#9C6FE4] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="size-5" aria-hidden="true" />
                  ) : (
                    <Eye className="size-5" aria-hidden="true" />
                  )}
                </button>
              </div>
              {fieldErrors.passwordConfirmation && (
                <p
                  id="register-password-confirm-error"
                  role="alert"
                  className="pt-0.5 text-xs text-destructive-text"
                >
                  {fieldErrors.passwordConfirmation}
                </p>
              )}
            </div>

            {/* Tombol Utama */}
            <div className="pt-2">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-10 w-full rounded-[10px] bg-[#9C6FE4] text-sm font-normal text-white shadow-none hover:bg-[#8B5CD6] xl:h-11 xl:rounded-[12px] xl:text-[15px]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    <span>Processing...</span>
                  </>
                ) : (
                  'Sign Up'
                )}
              </Button>
            </div>
          </form>
        </div>

        {/* Footer Horizontal di Bawah Panel Kiri */}
        <footer className="flex items-center gap-8 pt-1 sm:gap-10">
          <p className="text-[13px] font-normal text-white/50 sm:text-sm">
            Already have an account?
          </p>
          <Link
            to="/login"
            className={cn(
              buttonVariants({ variant: 'secondary' }),
              'h-9 shrink-0 rounded-[8px] border-0 bg-[#333437] px-5 text-[13px] font-normal text-white shadow-none hover:bg-[#3F4045] xl:h-10 xl:text-sm'
            )}
          >
            Login
          </Link>
        </footer>
      </div>
    </AuthLayout>
  )
}
