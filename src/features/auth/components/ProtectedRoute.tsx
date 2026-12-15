import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/context/useAuth'

function BootLoadingScreen() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6">
      <div className="text-center space-y-2">
        <p className="font-display text-lg font-bold text-[#0a1f4d]">Abriendo Brindo POS...</p>
        <p className="text-sm text-[#4a5d80]">Cargando base de datos local</p>
      </div>
    </div>
  )
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isBooting, session } = useAuth()
  if (isBooting) return <BootLoadingScreen />
  if (!session) return <Navigate to="/" replace />
  return <>{children}</>
}

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { isBooting, session } = useAuth()
  if (isBooting) return <BootLoadingScreen />
  if (session) return <Navigate to="/app" replace />
  return <>{children}</>
}
