import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext, type AuthContextValue } from '@/features/auth/context/useAuth'
import { dexieAuthRepository } from '@/features/auth/services/dexieAuthRepository'
import type {
  AuthRepository,
  AuthSession,
  LocalBusinessProfile,
} from '@/features/auth/types/auth.types'

interface AuthProviderProps {
  children: ReactNode
  repository?: AuthRepository
}

export function AuthProvider({
  children,
  repository = dexieAuthRepository,
}: AuthProviderProps) {
  const [isBooting, setIsBooting] = useState(true)
  const [business, setBusiness] = useState<LocalBusinessProfile | null>(null)
  const [session, setSession] = useState<AuthSession | null>(null)

  const refreshAuthState = useCallback(async () => {
    setIsBooting(true)
    try {
      const state = await repository.getInitialState()
      setBusiness(state.business)
      setSession(state.session)
    } finally {
      setIsBooting(false)
    }
  }, [repository])

  useEffect(() => {
    let active = true
    repository
      .getInitialState()
      .then((state) => {
        if (!active) return
        setBusiness(state.business)
        setSession(state.session)
      })
      .finally(() => {
        if (active) setIsBooting(false)
      })
    return () => {
      active = false
    }
  }, [repository])

  const logout = useCallback(async () => {
    if (session) {
      await repository.logout(session.id)
    }
    setSession(null)
  }, [repository, session])

  const value = useMemo<AuthContextValue>(
    () => ({
      isBooting,
      business,
      session,
      setBusiness,
      setSession,
      refreshAuthState,
      logout,
    }),
    [isBooting, business, session, refreshAuthState, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
