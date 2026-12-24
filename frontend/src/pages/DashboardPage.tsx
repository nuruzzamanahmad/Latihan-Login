import { useState } from 'react'
import { Loader2, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'

export function DashboardPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function handleLogout() {
    if (isLoggingOut) return
    setIsLoggingOut(true)
    try {
      await logout()
      navigate('/login', { replace: true })
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <span className="text-lg font-bold tracking-tight">HRM Sakma</span>
          <Button
            type="button"
            variant="outline"
            disabled={isLoggingOut}
            onClick={handleLogout}
            className="h-9 rounded-lg border-destructive/50 text-destructive-text hover:bg-destructive-surface hover:text-destructive-text"
          >
            {isLoggingOut ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="size-4" aria-hidden="true" />
            )}
            <span>Keluar</span>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Selamat datang, {user?.name ?? 'Pengguna'}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {user?.email} &middot; {user?.role}
        </p>
      </main>
    </div>
  )
}
