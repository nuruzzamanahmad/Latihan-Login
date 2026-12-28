import { useState, type FormEvent } from 'react'
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthLayout } from '@/layouts/AuthLayout'
import { cn } from '@/lib/utils'
import { normalizeEmail, validateEmail } from '@/lib/validation'
import {
  DEFAULT_FORGOT_PASSWORD_MESSAGE,
  authService,
} from '@/services/authService'
import { AuthApiError } from '@/types/auth'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [emailError, setEmailError] = useState<string | undefined>()
  const [generalError, setGeneralError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    setGeneralError(null)
    setSuccessMessage(null)

    const validationError = validateEmail(email)
    if (validationError) {
      setEmailError(validationError)
      return
    }

    const normalized = normalizeEmail(email)
    setEmailError(undefined)
    setEmail(normalized)
    setIsSubmitting(true)

    try {
      const message = await authService.requestPasswordReset(normalized)
      setSuccessMessage(message || DEFAULT_FORGOT_PASSWORD_MESSAGE)
    } catch (error) {
      if (error instanceof AuthApiError) {
        if (error.fieldErrors?.email) {
          setEmailError(error.fieldErrors.email)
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
    <AuthLayout subtitle="Pulihkan akses akun HRM Sakma Anda">
      <div className="flex flex-1 flex-col justify-between gap-8">
        <div className="my-auto space-y-8 py-3 xl:space-y-10">
          <header className="space-y-1.5">
            <h1 className="text-[1.875rem] leading-tight font-bold tracking-tight text-white xl:text-[2.25rem]">
              Lupa Kata Sandi
            </h1>
            <p className="text-balance text-sm font-medium text-white/70">
              Masukkan email akun HRM Sakma Anda untuk menerima tautan atur
              ulang kata sandi
            </p>
          </header>

          {generalError && (
            <Alert variant="destructive" className="rounded-xl px-4 py-3">
              <AlertCircle className="size-4" aria-hidden="true" />
              <AlertDescription>{generalError}</AlertDescription>
            </Alert>
          )}

          {successMessage && (
            <Alert variant="success" className="rounded-xl px-4 py-3">
              <CheckCircle2 className="size-4" aria-hidden="true" />
              <AlertDescription>{successMessage}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* Email — minimalis 1 baris */}
            <div className="space-y-1">
              <div className="relative">
                <Input
                  id="forgot-email"
                  name="email"
                  type="email"
                  variant="underline"
                  autoComplete="email"
                  placeholder=" "
                  value={email}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? 'forgot-email-error' : undefined}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (emailError) setEmailError(undefined)
                    if (generalError) setGeneralError(null)
                    if (successMessage) setSuccessMessage(null)
                  }}
                  className="peer"
                />
                <Label
                  htmlFor="forgot-email"
                  className="pointer-events-none absolute top-2 left-0 origin-left text-sm font-normal text-white/50 transition-all duration-150 peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-[#B794F4] peer-[:not(:placeholder-shown)]:-top-3.5 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-white/50 peer-[:-webkit-autofill]:-top-3.5 peer-[:-webkit-autofill]:text-xs"
                >
                  Email
                </Label>
              </div>
              {emailError && (
                <p
                  id="forgot-email-error"
                  role="alert"
                  className="pt-1 text-xs text-destructive-text sm:text-sm"
                >
                  {emailError}
                </p>
              )}
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-10 w-full rounded-[10px] bg-[#9C6FE4] text-sm font-normal text-white shadow-none hover:bg-[#8B5CD6] xl:h-11 xl:rounded-[12px] xl:text-[15px]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    <span>Mengirim...</span>
                  </>
                ) : (
                  'Kirim Tautan Atur Ulang'
                )}
              </Button>
            </div>
          </form>
        </div>

        {/* Footer Horizontal di Bawah Panel Kiri */}
        <footer className="flex items-center gap-8 pt-2 sm:gap-10">
          <p className="text-[13px] font-normal text-white/50 sm:text-sm">
            Ingat kata sandi?
          </p>
          <Link
            to="/login"
            className={cn(
              buttonVariants({ variant: 'secondary' }),
              'h-9 shrink-0 rounded-[8px] border-0 bg-[#333437] px-5 text-[13px] font-normal text-white shadow-none hover:bg-[#3F4045] xl:h-10 xl:text-sm'
            )}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Masuk</span>
          </Link>
        </footer>
      </div>
    </AuthLayout>
  )
}
