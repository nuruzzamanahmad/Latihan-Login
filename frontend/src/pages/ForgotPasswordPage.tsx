import { useState, type FormEvent } from 'react'
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthLayout } from '@/layouts/AuthLayout'
import { isValidEmail, normalizeEmail } from '@/lib/validation'
import { authService } from '@/services/authService'

const NEUTRAL_SUCCESS_MESSAGE =
  'Jika email terdaftar, tautan atur ulang telah dikirim ke email Anda. Periksa kotak masuk atau folder spam.'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [emailError, setEmailError] = useState<string | undefined>()
  const [isSubmitted, setIsSubmitted] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const normalized = normalizeEmail(email)
    if (!normalized) {
      setEmailError('Email wajib diisi.')
      setIsSubmitted(false)
      return
    }

    if (!isValidEmail(normalized)) {
      setEmailError(
        'Format email tidak valid. Contoh: nama@gmail.com atau nama@perusahaan.com'
      )
      setIsSubmitted(false)
      return
    }

    setEmailError(undefined)
    setEmail(normalized)
    setIsSubmitting(true)

    try {
      await authService.requestPasswordReset(normalized)
      setIsSubmitted(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <div className="space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Lupa Kata Sandi
          </h1>
          <p className="text-balance text-sm text-muted-foreground">
            Masukkan email yang terhubung dengan akun HRM Sakma Anda untuk
            menerima tautan atur ulang kata sandi.
          </p>
        </header>

        {isSubmitted && (
          <Alert variant="success" className="rounded-xl px-4 py-3">
            <CheckCircle2 className="size-4" aria-hidden="true" />
            <AlertDescription>{NEUTRAL_SUCCESS_MESSAGE}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="forgot-email">Email</Label>
            <Input
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="nama@perusahaan.com"
              value={email}
              disabled={isSubmitting}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? 'forgot-email-error' : undefined}
              onChange={(event) => {
                setEmail(event.target.value)
                if (emailError) setEmailError(undefined)
                if (isSubmitted) setIsSubmitted(false)
              }}
              className="h-11 rounded-xl px-3.5"
            />
            {emailError && (
              <p
                id="forgot-email-error"
                role="alert"
                className="text-xs text-destructive-text sm:text-sm"
              >
                {emailError}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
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
        </form>

        <div className="border-t border-border pt-5 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded text-sm font-medium text-[#B794F4] underline-offset-4 transition-colors hover:text-[#C8A8F8] hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Kembali ke Masuk</span>
          </Link>
        </div>
      </div>
    </AuthLayout>
  )
}
