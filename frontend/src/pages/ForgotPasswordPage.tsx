import { Link } from 'react-router-dom'
import { buttonVariants } from '@/components/ui/button'
import { AuthLayout } from '@/layouts/AuthLayout'
import { cn } from '@/lib/utils'

export function ForgotPasswordPage() {
  return (
    <AuthLayout>
      <div className="space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Lupa Kata Sandi
          </h1>
          <p className="text-sm text-muted-foreground">
            Halaman permintaan atur ulang kata sandi sedang disiapkan.
          </p>
        </header>

        <Link
          to="/login"
          className={cn(
            buttonVariants({ variant: 'secondary' }),
            'h-11 w-full rounded-xl border border-border text-sm font-medium hover:bg-accent'
          )}
        >
          Kembali ke Masuk
        </Link>
      </div>
    </AuthLayout>
  )
}
