import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authStore } from '../api/authStore'
import { getMe, type Me } from '../api/meApi'

type AuthContextValue = {
  token: string | null
  me: Me | null
  isAuthenticated: boolean
  isAdmin: boolean
  refreshMe: () => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const apiBaseUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080'

  const [token, setToken] = useState<string | null>(authStore.get())
  const [me, setMe] = useState<Me | null>(null)

  useEffect(() => {
    authStore.setListener(setToken)
    return () => authStore.clearListener()
  }, [])

  const refreshMe = async () => {
    const currentToken = authStore.get()
    if (!currentToken) {
      setMe(null)
      return
    }

    try {
      const next = await getMe(apiBaseUrl, currentToken)
      setMe(next)
    } catch {
      // If token is invalid/expired, treat as logged out
      authStore.clear()
      setMe(null)
    }
  }

  useEffect(() => {
    void refreshMe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiBaseUrl, token])

  const logout = () => {
    authStore.clear()
    setMe(null)
  }

  const isAuthenticated = !!token
  const isAdmin = useMemo(() => (me?.roles ?? []).includes('ROLE_ADMIN'), [me])

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      me,
      isAuthenticated,
      isAdmin,
      refreshMe,
      logout,
    }),
    [token, me, isAuthenticated, isAdmin],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
