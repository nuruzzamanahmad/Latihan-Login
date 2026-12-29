import { useState } from 'react'
import { AlertCircle, Loader2, LogOut, Mail, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useAuth } from '@/contexts/AuthContext'
import { AuthApiError } from '@/types/auth'

export function DashboardPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState<string | null>(null)

  async function handleLogout() {
    if (isLoggingOut) return
    setLogoutError(null)
    setIsLoggingOut(true)

    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      if (error instanceof AuthApiError) {
        setLogoutError(error.message)
      } else {
        setLogoutError(
          'Unable to connect to the server. Please check your connection and try again.'
        )
      }
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="min-h-svh bg-background text-foreground">
      {/* Header / Navbar Ringkas */}
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground"
            >
              L
            </span>
            <span className="truncate text-lg font-bold tracking-tight text-foreground">
              Student Portal
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={isLoggingOut}
            onClick={handleLogout}
            className="h-9 shrink-0 rounded-lg border-destructive/60 bg-transparent px-3.5 text-sm font-medium text-destructive-text hover:bg-destructive-surface hover:text-destructive-text"
          >
            {isLoggingOut ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="size-4" aria-hidden="true" />
            )}
            <span>Logout</span>
          </Button>
        </div>
      </header>

      {/* Area Konten Utama */}
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        {logoutError && (
          <Alert variant="destructive" className="rounded-xl px-4 py-3">
            <AlertCircle className="size-4" aria-hidden="true" />
            <AlertDescription>{logoutError}</AlertDescription>
          </Alert>
        )}

        <section className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome, {user?.name ?? 'User'}
          </h1>
          <p className="text-sm text-muted-foreground">
            Your session is active. Here is a summary of your student account details.
          </p>
        </section>

        {/* Kartu Info Akun */}
        <Card className="rounded-2xl border border-border bg-card py-6 ring-0">
          <CardHeader className="px-6">
            <CardTitle className="text-lg font-semibold text-card-foreground">
              Account Information
            </CardTitle>
            <CardDescription>
              Account details linked to your current session.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 px-6">
            <div className="flex flex-col gap-1 rounded-xl border border-border bg-background/40 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <Mail className="size-4 shrink-0" aria-hidden="true" />
                <span>Email</span>
              </div>
              <p className="break-all text-sm font-medium text-foreground">
                {user?.email ?? '-'}
              </p>
            </div>

            <div className="flex flex-col gap-2 rounded-xl border border-border bg-background/40 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
                <span>Role</span>
              </div>
              <Badge
                variant="outline"
                className="h-auto rounded-full border-primary/50 bg-primary/20 px-3 py-1 text-xs font-medium text-[#E9DDFF]"
              >
                {user?.role ?? 'Student'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
