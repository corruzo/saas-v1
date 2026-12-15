import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  KeyRound,
  Store,
  Upload,
  UserCheck,
} from 'lucide-react'
import { type ChangeEvent, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import { PasswordField } from '@/features/auth/components/PasswordField'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import {
  BUSINESS_TYPES,
  type OnboardingBusinessValues,
  type OnboardingOwnerValues,
  onboardingBusinessSchema,
  onboardingOwnerSchema,
} from '@/features/auth/schemas/auth.schemas'
import type { OnboardingInput } from '@/features/auth/types/auth.types'
import { downloadTextFile } from '@/features/backup/services/backupService'
import { cn } from '@/lib/utils'

interface OnboardingWizardProps {
  isSubmitting: boolean
  feedback: AuthFeedback | null
  recoveryCode: string | null
  onCompleteOnboarding: (input: OnboardingInput) => Promise<{ ok: boolean }>
  onFinishToLogin: () => void
  onImportBackup: (file: File) => Promise<void>
}

type OnboardingStep = 1 | 2 | 3

const STEP_LABELS: Record<OnboardingStep, string> = {
  1: 'Tu local',
  2: 'Cuenta principal',
  3: 'Código de recuperación',
}

export function OnboardingWizard({
  isSubmitting,
  feedback,
  recoveryCode,
  onCompleteOnboarding,
  onFinishToLogin,
  onImportBackup,
}: OnboardingWizardProps) {
  const [step, setStep] = useState<OnboardingStep>(1)
  const [copiedCode, setCopiedCode] = useState(false)
  const [hasDownloadedCode, setHasDownloadedCode] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [businessDraft, setBusinessDraft] = useState<OnboardingBusinessValues>({
    nombreNegocio: '',
    tipoNegocio: 'Bar y Bodegón',
    rif: '',
    telefono: '',
  })
  const [ownerDraft, setOwnerDraft] = useState<OnboardingOwnerValues | null>(null)

  const businessForm = useForm<OnboardingBusinessValues>({
    resolver: zodResolver(onboardingBusinessSchema),
    defaultValues: businessDraft,
  })

  const ownerForm = useForm<OnboardingOwnerValues>({
    resolver: zodResolver(onboardingOwnerSchema),
    defaultValues: {
      nombre: '',
      correo: '',
      contrasena: '',
    },
  })

  const selectedType = useWatch({
    control: businessForm.control,
    name: 'tipoNegocio',
  })

  const activeStep: OnboardingStep = recoveryCode ? 3 : step

  const handleStep1Submit = (values: OnboardingBusinessValues) => {
    setBusinessDraft(values)
    setStep(2)
  }

  const handleStep2Submit = async (values: OnboardingOwnerValues) => {
    const result = await onCompleteOnboarding({
      ...businessDraft,
      ...values,
    })
    if (result.ok) {
      setOwnerDraft(values)
      setStep(3)
    }
  }

  const handleCopyCode = async () => {
    if (!recoveryCode) return
    try {
      await navigator.clipboard.writeText(recoveryCode)
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 2500)
    } catch {
      // Clipboard no disponible en algunos contextos
    }
  }

  const handleDownloadCode = () => {
    if (!recoveryCode) return
    const safeName = businessDraft.nombreNegocio
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
    const content = [
      'BRINDO POS - CÓDIGO DE RECUPERACIÓN LOCAL',
      '========================================',
      `Local: ${businessDraft.nombreNegocio}`,
      `Propietario: ${ownerDraft?.nombre ?? ''}`,
      `Correo: ${ownerDraft?.correo ?? ''}`,
      '',
      `Código de recuperación: ${recoveryCode}`,
      '',
      'Guarda este archivo en un lugar seguro.',
      'Es la única forma de restablecer tu contraseña sin internet.',
    ].join('\n')

    downloadTextFile(`brindo-recuperacion-${safeName || 'local'}.txt`, content)
    setHasDownloadedCode(true)
  }

  const handleBackupFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    await onImportBackup(file)
  }

  return (
    <Card className="w-full max-w-xl mx-auto p-6 sm:p-8">
      <div className="mb-7 space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-[#4a5d80]">
          <span>Configuración inicial · Paso {activeStep} de 3</span>
          <span className="text-[#0066ff]">{STEP_LABELS[activeStep]}</span>
        </div>

        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-[#f4f6fa]"
          role="progressbar"
          aria-valuenow={activeStep}
          aria-valuemin={1}
          aria-valuemax={3}
        >
          <div
            className="h-full rounded-full bg-[#0066ff] transition-all duration-300"
            style={{ width: `${(activeStep / 3) * 100}%` }}
          />
        </div>
      </div>

      {activeStep === 1 && (
        <form
          onSubmit={businessForm.handleSubmit(handleStep1Submit)}
          noValidate
          className="space-y-5"
        >
          <AuthFeedbackBanner feedback={feedback} />

          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#0a1f4d] sm:text-[28px]">
              Configura tu local
            </h2>
            <p className="mt-1.5 text-[15px] text-[#4a5d80]">
              Es la primera vez que abres Brindo en este equipo. Empecemos con los datos de tu negocio.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="onb-negocio">Nombre del local</Label>
            <Input
              id="onb-negocio"
              placeholder="Ej. Bodegón & Barra El Ávila"
              hasError={Boolean(businessForm.formState.errors.nombreNegocio)}
              aria-describedby={
                businessForm.formState.errors.nombreNegocio ? 'onb-negocio-error' : undefined
              }
              {...businessForm.register('nombreNegocio')}
            />
            {businessForm.formState.errors.nombreNegocio && (
              <p id="onb-negocio-error" className="text-xs font-medium text-red-600">
                {businessForm.formState.errors.nombreNegocio.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Tipo de negocio</Label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {BUSINESS_TYPES.map((type) => {
                const isSelected = selectedType === type
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() =>
                      businessForm.setValue('tipoNegocio', type, { shouldValidate: true })
                    }
                    className={cn(
                      'rounded-full border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0066ff]',
                      isSelected
                        ? 'border-[#0066ff] bg-[#eef5ff] text-[#0066ff]'
                        : 'border-[#e3e8f2] bg-white text-[#4a5d80] hover:bg-[#f4f6fa] hover:text-[#0a1f4d]',
                    )}
                    aria-pressed={isSelected}
                  >
                    {type}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="onb-rif">
                RIF <span className="font-normal text-[#4a5d80]">(opcional)</span>
              </Label>
              <Input
                id="onb-rif"
                placeholder="J-12345678-9"
                hasError={Boolean(businessForm.formState.errors.rif)}
                aria-describedby={businessForm.formState.errors.rif ? 'onb-rif-error' : undefined}
                {...businessForm.register('rif')}
              />
              {businessForm.formState.errors.rif && (
                <p id="onb-rif-error" className="text-xs font-medium text-red-600">
                  {businessForm.formState.errors.rif.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="onb-telefono">
                Teléfono <span className="font-normal text-[#4a5d80]">(opcional)</span>
              </Label>
              <Input
                id="onb-telefono"
                type="tel"
                placeholder="0414-0000000"
                hasError={Boolean(businessForm.formState.errors.telefono)}
                {...businessForm.register('telefono')}
              />
            </div>
          </div>

          <div className="pt-2 space-y-4">
            <Button type="submit" className="w-full">
              Continuar
              <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Button>

            <div className="border-t border-[#e3e8f2] pt-4 text-center">
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleBackupFileChange}
                className="hidden"
                aria-label="Importar archivo de respaldo JSON"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4a5d80] hover:text-[#0066ff] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0066ff] rounded"
              >
                <Upload className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                ¿Ya tienes un respaldo? Importar archivo JSON
              </button>
            </div>
          </div>
        </form>
      )}

      {activeStep === 2 && (
        <form
          onSubmit={ownerForm.handleSubmit(handleStep2Submit)}
          noValidate
          className="space-y-4"
        >
          <AuthFeedbackBanner feedback={feedback} />

          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#0a1f4d] sm:text-[28px]">
              Crea la cuenta principal
            </h2>
            <p className="mt-1.5 text-[15px] text-[#4a5d80]">
              Será el usuario <strong className="text-[#0a1f4d]">Propietario</strong> de{' '}
              <span className="font-semibold text-[#0a1f4d]">{businessDraft.nombreNegocio}</span>.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="onb-nombre">Tu nombre completo</Label>
            <Input
              id="onb-nombre"
              autoComplete="name"
              placeholder="Carlos Méndez"
              hasError={Boolean(ownerForm.formState.errors.nombre)}
              aria-describedby={ownerForm.formState.errors.nombre ? 'onb-nombre-error' : undefined}
              {...ownerForm.register('nombre')}
            />
            {ownerForm.formState.errors.nombre && (
              <p id="onb-nombre-error" className="text-xs font-medium text-red-600">
                {ownerForm.formState.errors.nombre.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="onb-correo">Correo electrónico</Label>
            <Input
              id="onb-correo"
              type="email"
              autoComplete="email"
              placeholder="carlos@tubodegon.com"
              hasError={Boolean(ownerForm.formState.errors.correo)}
              aria-describedby={ownerForm.formState.errors.correo ? 'onb-correo-error' : undefined}
              {...ownerForm.register('correo')}
            />
            {ownerForm.formState.errors.correo && (
              <p id="onb-correo-error" className="text-xs font-medium text-red-600">
                {ownerForm.formState.errors.correo.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="onb-contrasena">Contraseña (mínimo 8 caracteres)</Label>
            <PasswordField
              id="onb-contrasena"
              autoComplete="new-password"
              placeholder="Mínimo 8 caracteres"
              hasError={Boolean(ownerForm.formState.errors.contrasena)}
              aria-describedby={
                ownerForm.formState.errors.contrasena ? 'onb-contrasena-error' : undefined
              }
              {...ownerForm.register('contrasena')}
            />
            {ownerForm.formState.errors.contrasena && (
              <p id="onb-contrasena-error" className="text-xs font-medium text-red-600">
                {ownerForm.formState.errors.contrasena.message}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              className="sm:w-1/3"
              onClick={() => setStep(1)}
              disabled={isSubmitting}
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              Atrás
            </Button>
            <Button type="submit" className="sm:w-2/3" isLoading={isSubmitting}>
              {isSubmitting ? 'Guardando en este equipo...' : 'Finalizar configuración'}
            </Button>
          </div>
        </form>
      )}

      {activeStep === 3 && recoveryCode && (
        <div className="space-y-5">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
              <KeyRound className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#0a1f4d]">
                Guarda tu código de recuperación
              </h2>
              <p className="mt-1 text-sm text-[#4a5d80]">
                Se muestra <strong className="text-[#0a1f4d]">una sola vez</strong>. Al no usar
                internet ni correo externo, lo necesitarás si olvidas tu contraseña.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#0066ff]/25 bg-[#eef5ff]/70 p-4 text-center space-y-3">
            <p className="font-mono text-xl font-bold tracking-wider text-[#0a1f4d] select-all">
              {recoveryCode}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Button type="button" variant="outline" size="sm" onClick={handleCopyCode}>
                {copiedCode ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" strokeWidth={2.2} />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Copiar código
                  </>
                )}
              </Button>
              <Button type="button" variant="primary" size="sm" onClick={handleDownloadCode}>
                <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                {hasDownloadedCode ? 'Descargado (.txt)' : 'Descargar código (.txt)'}
              </Button>
            </div>
          </div>

          <div className="space-y-2.5 rounded-2xl border border-[#e3e8f2] bg-[#f4f6fa] p-4 text-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Store className="h-4 w-4 text-[#0066ff]" strokeWidth={1.75} aria-hidden="true" />
                <span className="font-bold text-[#0a1f4d]">{businessDraft.nombreNegocio}</span>
              </div>
              <Badge variant="info">{businessDraft.tipoNegocio}</Badge>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[#e3e8f2] pt-2.5">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-[#0066ff]" strokeWidth={1.75} aria-hidden="true" />
                <span className="font-medium text-[#0a1f4d]">
                  {ownerDraft?.nombre} · {ownerDraft?.correo}
                </span>
              </div>
              <Badge variant="neutral">Propietario</Badge>
            </div>
          </div>

          <Button type="button" className="w-full" onClick={onFinishToLogin}>
            Ya guardé mi código, ir a iniciar sesión
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </Button>
        </div>
      )}
    </Card>
  )
}
