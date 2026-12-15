import { createContext, useContext } from 'react'
import type { AuthSession, LocalBusinessProfile } from '@/features/auth/types/auth.types'

export interface AuthContextValue {
  isBooting: boolean
  business: LocalBusinessProfile | null
  session: AuthSession | null
  setBusiness: (business: LocalBusinessProfile | null) => void
  setSession: (session: AuthSession | null) => void
  refreshAuthState: () => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider.')
  }
  return ctx
}
