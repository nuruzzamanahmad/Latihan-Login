import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { authService } from '@/services/authService'
import {
  AuthApiError,
  type AuthStatus,
  type LoginPayload,
  type RegisterPayload,
  type User,
} from '@/types/auth'

interface AuthContextValue {
  status: AuthStatus
  user: User | null
  login: (payload: LoginPayload) => Promise<User>
  register: (payload: RegisterPayload) => Promise<User>
  logout: () => Promise<void>
  checkSession: () => Promise<User | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [user, setUser] = useState<User | null>(null)

  const checkSession = useCallback(async (): Promise<User | null> => {
    setStatus('loading')
    try {
      const sessionUser = await authService.getSession()
      if (sessionUser) {
        setUser(sessionUser)
        setStatus('authenticated')
        return sessionUser
      } else {
        setUser(null)
        setStatus('unauthenticated')
        return null
      }
    } catch {
      setUser(null)
      setStatus('unauthenticated')
      return null
    }
  }, [])

  useEffect(() => {
    void checkSession()
  }, [checkSession])

  const login = useCallback(async (payload: LoginPayload) => {
    const loggedInUser = await authService.login(payload)
    setUser(loggedInUser)
    setStatus('authenticated')
    return loggedInUser
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    const createdUser = await authService.register(payload)
    setUser(createdUser)
    setStatus('authenticated')
    return createdUser
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
      setUser(null)
      setStatus('unauthenticated')
    } catch (error) {
      if (error instanceof AuthApiError && error.status === 401) {
        setUser(null)
        setStatus('unauthenticated')
        return
      }
      throw error
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      login,
      register,
      logout,
      checkSession,
    }),
    [status, user, login, register, logout, checkSession]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider')
  }
  return context
}
