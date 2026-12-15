import { HardDrive, RotateCcw } from 'lucide-react'
import { BrindoLogo } from '@/components/brand/BrindoLogo'
import { Badge } from '@/components/ui/badge'
import type { AuthView } from '@/features/auth/types/auth.types'

interface AuthHeaderProps {
  activeView: AuthView
  onPreviewLogin: () => void
  onResetOnboarding: () => void
}

export function AuthHeader({
  activeView,
  onPreviewLogin,
  onResetOnboarding,
}: AuthHeaderProps) {
  const isOnboarding = activeView === 'onboarding'

  return (
    <header className="w-full border-b border-[#e3e8f2]/80 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <BrindoLogo />

        <div className="flex items-center gap-2.5">
          <Badge variant="neutral" className="hidden sm:inline-flex">
            <HardDrive className="h-3.5 w-3.5 text-[#0066ff]" strokeWidth={1.75} aria-hidden="true" />
            100% local · USD
          </Badge>

          {isOnboarding ? (
            <button
              type="button"
              onClick={onPreviewLogin}
              className="rounded-full border border-[#e3e8f2] bg-[#f4f6fa] px-3 py-1.5 text-xs font-semibold text-[#4a5d80] transition-colors hover:border-[#0066ff]/40 hover:text-[#0066ff] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0066ff]"
            >
              Ver pantalla de Login
            </button>
          ) : (
            <button
              type="button"
              onClick={onResetOnboarding}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e3e8f2] bg-[#f4f6fa] px-3 py-1.5 text-xs font-semibold text-[#4a5d80] transition-colors hover:border-[#0066ff]/40 hover:text-[#0066ff] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0066ff]"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
              Simular primera vez
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
