import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/features/auth/context/useAuth'

function BootLoadingScreen() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-3 text-center">
        <Skeleton className="mx-auto h-6 w-40" />
        <Skeleton className="mx-auto h-4 w-56" />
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
