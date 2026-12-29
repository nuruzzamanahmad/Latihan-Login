import { Loader2 } from 'lucide-react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

function SessionLoadingScreen() {
  return (
    <div
      className="flex min-h-svh w-full flex-col items-center justify-center gap-3 bg-background text-foreground"
      role="status"
      aria-live="polite"
    >
      <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">Checking session...</p>
    </div>
  )
}

export function ProtectedRoute() {
  const { status } = useAuth()

  if (status === 'loading') {
    return <SessionLoadingScreen />
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export function GuestRoute() {
  const { status } = useAuth()

  if (status === 'loading') {
    return <SessionLoadingScreen />
  }

  if (status === 'authenticated') {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

export function RootRedirect() {
  const { status } = useAuth()

  if (status === 'loading') {
    return <SessionLoadingScreen />
  }

  return (
    <Navigate
      to={status === 'authenticated' ? '/dashboard' : '/login'}
      replace
    />
  )
}
