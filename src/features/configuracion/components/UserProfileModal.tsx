import { useState } from 'react'
import { Modal } from '@/components/ui/modal'
import { PasswordSettingsCard } from '@/features/configuracion/components/PasswordSettingsCard'
import { ProfileSettingsCard } from '@/features/configuracion/components/ProfileSettingsCard'
import { useSettings } from '@/features/configuracion/hooks/useSettings'
import { cn } from '@/lib/utils'

interface UserProfileModalProps {
  open: boolean
  onClose: () => void
}

export function UserProfileModal({ open, onClose }: UserProfileModalProps) {
  const [tab, setTab] = useState<'datos' | 'password'>('datos')
  const {
    session,
    busySection,
    profileFeedback,
    passwordFeedback,
    saveProfile,
    verifyCurrentPassword,
    savePassword,
  } = useSettings()

  if (!session) return null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Perfil de usuario"
      description="Administra tus datos personales y tu contraseña de acceso."
    >
      <div className="mb-5 flex gap-2 border-b border-[#e3e8f2] pb-3">
        <button
          type="button"
          onClick={() => setTab('datos')}
          className={cn(
            'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
            tab === 'datos'
              ? 'bg-[#eef5ff] text-[#0066ff]'
              : 'text-[#4a5d80] hover:bg-[#f4f6fa] hover:text-[#0a1f4d]',
          )}
        >
          Mis datos
        </button>
        <button
          type="button"
          onClick={() => setTab('password')}
          className={cn(
            'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
            tab === 'password'
              ? 'bg-[#eef5ff] text-[#0066ff]'
              : 'text-[#4a5d80] hover:bg-[#f4f6fa] hover:text-[#0a1f4d]',
          )}
        >
          Contraseña
        </button>
      </div>

      {tab === 'datos' ? (
        <ProfileSettingsCard
          session={session}
          isSubmitting={busySection === 'profile'}
          feedback={profileFeedback}
          onSave={saveProfile}
        />
      ) : (
        <PasswordSettingsCard
          isSubmitting={busySection === 'password'}
          feedback={passwordFeedback}
          onVerifyCurrent={verifyCurrentPassword}
          onSave={savePassword}
        />
      )}
    </Modal>
  )
}
