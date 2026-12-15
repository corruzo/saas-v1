import { ArrowLeft, HardDrive, LogOut, Store } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrindoLogo } from '@/components/brand/BrindoLogo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/features/auth/context/useAuth'
import { BackupControls } from '@/features/backup/components/BackupControls'
import { BusinessSettingsCard } from '@/features/configuracion/components/BusinessSettingsCard'
import { PasswordSettingsCard } from '@/features/configuracion/components/PasswordSettingsCard'
import { ProfileSettingsCard } from '@/features/configuracion/components/ProfileSettingsCard'
import { RecoveryCodeCard } from '@/features/configuracion/components/RecoveryCodeCard'
import { useSettings } from '@/features/configuracion/hooks/useSettings'

export function SettingsPage() {
  const { logout } = useAuth()
  const {
    session,
    business,
    isOwner,
    busySection,
    profileFeedback,
    passwordFeedback,
    businessFeedback,
    recoveryFeedback,
    newRecoveryCode,
    saveProfile,
    savePassword,
    saveBusiness,
    generateNewRecoveryCode,
  } = useSettings()

  if (!session || !business) return null

  return (
    <div className="min-h-screen bg-white text-[#0a1f4d] flex flex-col">
      <header className="w-full border-b border-[#e3e8f2] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrindoLogo size="sm" />
            <span className="hidden sm:inline-block h-4 w-px bg-[#e3e8f2]" aria-hidden="true" />
            <span className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#0a1f4d]">
              <Store className="h-4 w-4 text-[#0066ff]" strokeWidth={1.75} aria-hidden="true" />
              {business.nombreNegocio}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Badge variant="info">{session.rol}</Badge>
            <Button type="button" variant="outline" size="sm" onClick={() => void logout()}>
              <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Cerrar sesión
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              to="/app"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0066ff] hover:underline focus-visible:outline-2 focus-visible:outline-[#0066ff] rounded"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              Volver al inicio
            </Link>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0a1f4d] sm:text-3xl">
              Perfil y configuración del comercio
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-start">
          <div className="space-y-6">
            <ProfileSettingsCard
              session={session}
              isSubmitting={busySection === 'profile'}
              feedback={profileFeedback}
              onSave={saveProfile}
            />

            <PasswordSettingsCard
              isSubmitting={busySection === 'password'}
              feedback={passwordFeedback}
              onSave={savePassword}
            />
          </div>

          <div className="space-y-6">
            <BusinessSettingsCard
              business={business}
              isOwner={isOwner}
              isSubmitting={busySection === 'business'}
              feedback={businessFeedback}
              onSave={saveBusiness}
            />

            <RecoveryCodeCard
              businessName={business.nombreNegocio}
              isOwner={isOwner}
              isSubmitting={busySection === 'recovery'}
              feedback={recoveryFeedback}
              recoveryCode={newRecoveryCode}
              onRegenerate={generateNewRecoveryCode}
            />

            <Card className="p-6 space-y-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
                  <HardDrive className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0a1f4d]">
                    Respaldo de datos (JSON)
                  </h2>
                  <p className="text-sm text-[#4a5d80]">
                    Exporta o restaura tu base local en cualquier momento.
                  </p>
                </div>
              </div>
              <BackupControls />
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
