import { BrindoLogo } from '@/components/brand/BrindoLogo'
import { Button } from '@/components/ui/button'
import type { AuthView } from '@/features/auth/types/auth.types'

interface AuthHeaderProps {
  activeView: AuthView
  onSwitchView: (view: AuthView) => void
}

export function AuthHeader({ activeView, onSwitchView }: AuthHeaderProps) {
  const isRegister = activeView === 'register'

  return (
    <header className="sticky top-0 z-20 w-full border-b border-[#e3e8f2]/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onSwitchView('login')}
          className="rounded-lg py-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066ff]"
          aria-label="Brindo POS, ir a iniciar sesión"
        >
          <BrindoLogo />
        </button>

        {isRegister ? (
          <Button variant="outline" size="sm" onClick={() => onSwitchView('login')}>
            Iniciar sesión
          </Button>
        ) : (
          <Button variant="primary" size="sm" onClick={() => onSwitchView('register')}>
            Crear mi negocio
          </Button>
        )}
      </div>
    </header>
  )
}
