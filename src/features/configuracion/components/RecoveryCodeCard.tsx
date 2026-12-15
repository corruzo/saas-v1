import { Check, Copy, Download, KeyRound, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import { downloadTextFile } from '@/features/backup/services/backupService'

interface RecoveryCodeCardProps {
  businessName: string
  isOwner: boolean
  isSubmitting: boolean
  feedback: AuthFeedback | null
  recoveryCode: string | null
  onRegenerate: () => Promise<unknown>
}

export function RecoveryCodeCard({
  businessName,
  isOwner,
  isSubmitting,
  feedback,
  recoveryCode,
  onRegenerate,
}: RecoveryCodeCardProps) {
  const [copied, setCopied] = useState(false)

  if (!isOwner) return null

  const handleCopy = async () => {
    if (!recoveryCode) return
    try {
      await navigator.clipboard.writeText(recoveryCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Clipboard no disponible
    }
  }

  const handleDownload = () => {
    if (!recoveryCode) return
    const safeName = businessName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
    downloadTextFile(
      `brindo-recuperacion-${safeName || 'local'}.txt`,
      `BRINDO POS - NUEVO CÓDIGO DE RECUPERACIÓN\nLocal: ${businessName}\nCódigo: ${recoveryCode}\n`,
    )
  }

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
          <KeyRound className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-lg font-bold text-[#0a1f4d]">
            Código de recuperación local
          </h2>
          <p className="text-sm text-[#4a5d80]">
            Si perdiste el código anterior, genera uno nuevo. El código previo dejará de funcionar.
          </p>
        </div>
      </div>

      <AuthFeedbackBanner feedback={feedback} />

      {recoveryCode && (
        <div className="rounded-2xl border border-[#0066ff]/25 bg-[#eef5ff]/70 p-4 text-center space-y-3">
          <p className="font-mono text-lg font-bold tracking-wider text-[#0a1f4d] select-all">
            {recoveryCode}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copiar
                </>
              )}
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={handleDownload}>
              <Download className="h-3.5 w-3.5" />
              Descargar (.txt)
            </Button>
          </div>
        </div>
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => void onRegenerate()}
        isLoading={isSubmitting}
      >
        <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        {isSubmitting ? 'Generando...' : 'Generar nuevo código de recuperación'}
      </Button>
    </Card>
  )
}
