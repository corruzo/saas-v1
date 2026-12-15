import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, Lock } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import { PasswordField } from '@/features/auth/components/PasswordField'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import {
  type NewPasswordStepValues,
  newPasswordStepSchema,
  type VerifyPasswordStepValues,
  verifyPasswordStepSchema,
} from '@/features/configuracion/schemas/settings.schemas'
import type { ChangePasswordInput } from '@/features/configuracion/types/settings.types'

interface PasswordSettingsCardProps {
  isSubmitting: boolean
  feedback: AuthFeedback | null
  onVerifyCurrent: (contrasenaActual: string) => Promise<{ ok?: boolean }>
  onSave: (values: ChangePasswordInput) => Promise<{ ok?: boolean }>
}

export function PasswordSettingsCard({
  isSubmitting,
  feedback,
  onVerifyCurrent,
  onSave,
}: PasswordSettingsCardProps) {
  const [step, setStep] = useState<1 | 2>(1)
  const [verifiedCurrentPassword, setVerifiedCurrentPassword] = useState('')

  const step1Form = useForm<VerifyPasswordStepValues>({
    resolver: zodResolver(verifyPasswordStepSchema),
    defaultValues: { contrasenaActual: '' },
  })

  const step2Form = useForm<NewPasswordStepValues>({
    resolver: zodResolver(newPasswordStepSchema),
    defaultValues: { nuevaContrasena: '', confirmarContrasena: '' },
  })

  const handleStep1Submit = async (values: VerifyPasswordStepValues) => {
    const res = await onVerifyCurrent(values.contrasenaActual)
    if (res?.ok) {
      setVerifiedCurrentPassword(values.contrasenaActual)
      setStep(2)
    }
  }

  const handleStep2Submit = async (values: NewPasswordStepValues) => {
    const res = await onSave({
      contrasenaActual: verifiedCurrentPassword,
      nuevaContrasena: values.nuevaContrasena,
    })
    if (res?.ok) {
      step1Form.reset()
      step2Form.reset()
      setVerifiedCurrentPassword('')
      setStep(1)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
            <Lock className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-display text-base font-bold text-[#0a1f4d]">Cambiar contraseña</h3>
            <p className="text-xs text-[#4a5d80]">Paso {step} de 2</p>
          </div>
        </div>
      </div>

      <AuthFeedbackBanner feedback={feedback} />

      {step === 1 ? (
        <form
          onSubmit={step1Form.handleSubmit(handleStep1Submit)}
          noValidate
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="pwd-actual">Contraseña actual</Label>
            <PasswordField
              id="pwd-actual"
              autoComplete="current-password"
              placeholder="Ingresa tu contraseña actual"
              hasError={Boolean(step1Form.formState.errors.contrasenaActual)}
              aria-describedby={
                step1Form.formState.errors.contrasenaActual ? 'pwd-actual-error' : undefined
              }
              {...step1Form.register('contrasenaActual')}
            />
            {step1Form.formState.errors.contrasenaActual && (
              <p id="pwd-actual-error" className="text-xs font-medium text-red-600">
                {step1Form.formState.errors.contrasenaActual.message}
              </p>
            )}
          </div>

          <Button type="submit" size="sm" isLoading={isSubmitting}>
            {isSubmitting ? 'Verificando...' : 'Continuar'}
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </Button>
        </form>
      ) : (
        <form
          onSubmit={step2Form.handleSubmit(handleStep2Submit)}
          noValidate
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="pwd-nueva">Nueva contraseña (mínimo 8 caracteres)</Label>
            <PasswordField
              id="pwd-nueva"
              autoComplete="new-password"
              placeholder="Mínimo 8 caracteres"
              hasError={Boolean(step2Form.formState.errors.nuevaContrasena)}
              aria-describedby={
                step2Form.formState.errors.nuevaContrasena ? 'pwd-nueva-error' : undefined
              }
              {...step2Form.register('nuevaContrasena')}
            />
            {step2Form.formState.errors.nuevaContrasena && (
              <p id="pwd-nueva-error" className="text-xs font-medium text-red-600">
                {step2Form.formState.errors.nuevaContrasena.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pwd-confirmar">Confirmar nueva contraseña</Label>
            <PasswordField
              id="pwd-confirmar"
              autoComplete="new-password"
              placeholder="Repite tu nueva contraseña"
              hasError={Boolean(step2Form.formState.errors.confirmarContrasena)}
              aria-describedby={
                step2Form.formState.errors.confirmarContrasena ? 'pwd-confirmar-error' : undefined
              }
              {...step2Form.register('confirmarContrasena')}
            />
            {step2Form.formState.errors.confirmarContrasena && (
              <p id="pwd-confirmar-error" className="text-xs font-medium text-red-600">
                {step2Form.formState.errors.confirmarContrasena.message}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setStep(1)}
              disabled={isSubmitting}
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              Atrás
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              {isSubmitting ? 'Actualizando...' : 'Actualizar contraseña'}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
