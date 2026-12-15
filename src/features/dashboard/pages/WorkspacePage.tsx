import { HardDrive, LayoutDashboard, ShieldCheck, Store, Users } from 'lucide-react'
import { useState } from 'react'
import { BrindoLogo } from '@/components/brand/BrindoLogo'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/features/auth/context/useAuth'
import { BackupControls } from '@/features/backup/components/BackupControls'
import { BusinessProfileModal } from '@/features/configuracion/components/BusinessProfileModal'
import { UserProfileModal } from '@/features/configuracion/components/UserProfileModal'
import { UserAccountDropdown } from '@/features/dashboard/components/UserAccountDropdown'
import { UsersSection } from '@/features/usuarios/components/UsersSection'
import { canViewUsersModule } from '@/features/usuarios/services/permissions'
import { cn } from '@/lib/utils'

type ActiveModal = 'user' | 'business' | null
type ActiveSection = 'overview' | 'users'

export function WorkspacePage() {
  const { session, business, logout } = useAuth()
  const [activeModal, setActiveModal] = useState<ActiveModal>(null)
  const [activeSection, setActiveSection] = useState<ActiveSection>('overview')

  if (!session) return null

  const showUsersTab = canViewUsersModule(session.rol)
  const effectiveSection: ActiveSection =
    activeSection === 'users' && showUsersTab ? 'users' : 'overview'

  return (
    <div className="min-h-screen bg-white text-[#0a1f4d] flex flex-col">
      <header className="w-full border-b border-[#e3e8f2] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <BrindoLogo size="sm" />
            <span className="hidden sm:inline-block h-4 w-px bg-[#e3e8f2]" aria-hidden="true" />
            <span className="hidden md:inline-flex items-center gap-1.5 text-sm font-semibold text-[#0a1f4d]">
              <Store className="h-4 w-4 text-[#0066ff]" strokeWidth={1.75} aria-hidden="true" />
              {business?.nombreNegocio ?? session.nombreNegocio}
            </span>

            <nav aria-label="Navegación principal" className="flex items-center gap-1.5 ml-2">
              <button
                type="button"
                onClick={() => setActiveSection('overview')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                  effectiveSection === 'overview'
                    ? 'bg-[#eef5ff] text-[#0066ff]'
                    : 'text-[#4a5d80] hover:bg-[#f4f6fa] hover:text-[#0a1f4d]',
                )}
              >
                <LayoutDashboard className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                Inicio
              </button>

              {showUsersTab && (
                <button
                  type="button"
                  onClick={() => setActiveSection('users')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    effectiveSection === 'users'
                      ? 'bg-[#eef5ff] text-[#0066ff]'
                      : 'text-[#4a5d80] hover:bg-[#f4f6fa] hover:text-[#0a1f4d]',
                  )}
                >
                  <Users className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  Usuarios
                </button>
              )}
            </nav>
          </div>

          <UserAccountDropdown
            session={session}
            onOpenUserProfile={() => setActiveModal('user')}
            onOpenBusinessProfile={() => setActiveModal('business')}
            onLogout={() => void logout()}
          />
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {effectiveSection === 'users' ? (
          <UsersSection />
        ) : (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#0a1f4d]">
                Hola, {session.nombreUsuario}
              </h1>
              <p className="text-base text-[#4a5d80]">
                Sesión local activa en{' '}
                <strong className="text-[#0a1f4d]">
                  {business?.nombreNegocio ?? session.nombreNegocio}
                </strong>{' '}
                ({business?.tipoNegocio ?? session.tipoNegocio}).
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Card className="p-6 space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
                    <ShieldCheck className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-lg font-bold text-[#0a1f4d]">
                    Sesión protegida
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-[#4a5d80]">
                  Tu cuenta (<span className="font-semibold text-[#0a1f4d]">{session.correo}</span>)
                  está autenticada localmente con PBKDF2 y persistida en IndexedDB.
                </p>
                {business?.rif && (
                  <p className="text-xs font-medium text-[#4a5d80]">
                    RIF del comercio: <span className="text-[#0a1f4d]">{business.rif}</span>
                  </p>
                )}
              </Card>

              <Card className="p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
                    <HardDrive className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-lg font-bold text-[#0a1f4d]">
                    Respaldo local (JSON)
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-[#4a5d80]">
                  Descarga respaldos periódicos para proteger tu información local.
                </p>
                <BackupControls />
              </Card>
            </div>
          </div>
        )}
      </main>

      <UserProfileModal open={activeModal === 'user'} onClose={() => setActiveModal(null)} />
      <BusinessProfileModal
        open={activeModal === 'business'}
        onClose={() => setActiveModal(null)}
      />
    </div>
  )
}
