import { useState } from 'react'
import { Modal } from '@/components/ui/modal'
import { BusinessSettingsCard } from '@/features/configuracion/components/BusinessSettingsCard'
import { RecoveryCodeCard } from '@/features/configuracion/components/RecoveryCodeCard'
import { useSettings } from '@/features/configuracion/hooks/useSettings'
import { cn } from '@/lib/utils'

interface BusinessProfileModalProps {
  open: boolean
  onClose: () => void
}

export function BusinessProfileModal({ open, onClose }: BusinessProfileModalProps) {
  const [tab, setTab] = useState<'comercio' | 'recuperacion'>('comercio')
  const {
    business,
    isOwner,
    busySection,
    businessFeedback,
    recoveryFeedback,
    newRecoveryCode,
    saveBusiness,
    generateNewRecoveryCode,
  } = useSettings()

  if (!business) return null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Perfil del comercio"
      description="Información fiscal, de contacto y recuperación local del negocio."
    >
      {isOwner && (
        <div className="mb-5 flex gap-2 border-b border-[#e3e8f2] pb-3">
          <button
            type="button"
            onClick={() => setTab('comercio')}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
              tab === 'comercio'
                ? 'bg-[#eef5ff] text-[#0066ff]'
                : 'text-[#4a5d80] hover:bg-[#f4f6fa] hover:text-[#0a1f4d]',
            )}
          >
            Datos del comercio
          </button>
          <button
            type="button"
            onClick={() => setTab('recuperacion')}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
              tab === 'recuperacion'
                ? 'bg-[#eef5ff] text-[#0066ff]'
                : 'text-[#4a5d80] hover:bg-[#f4f6fa] hover:text-[#0a1f4d]',
            )}
          >
            Código de recuperación
          </button>
        </div>
      )}

      {tab === 'comercio' || !isOwner ? (
        <BusinessSettingsCard
          business={business}
          isOwner={isOwner}
          isSubmitting={busySection === 'business'}
          feedback={businessFeedback}
          onSave={saveBusiness}
        />
      ) : (
        <RecoveryCodeCard
          businessName={business.nombreNegocio}
          isOwner={isOwner}
          isSubmitting={busySection === 'recovery'}
          feedback={recoveryFeedback}
          recoveryCode={newRecoveryCode}
          onRegenerate={generateNewRecoveryCode}
        />
      )}
    </Modal>
  )
}
