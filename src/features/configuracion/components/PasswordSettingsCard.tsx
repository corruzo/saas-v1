import { zodResolver } from '@hookform/resolvers/zod'
import { Lock } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import { PasswordField } from '@/features/auth/components/PasswordField'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import {
  type ChangePasswordFormValues,
  changePasswordSchema,
} from '@/features/configuracion/schemas/settings.schemas'
import type { ChangePasswordInput } from '@/features/configuracion/types/settings.types'

interface PasswordSettingsCardProps {
  isSubmitting: boolean
  feedback: AuthFeedback | null
  onSave: (values: ChangePasswordInput) => Promise<{ ok?: boolean }>
}

export function PasswordSettingsCard({
  isSubmitting,
  feedback,
  onSave,
}: PasswordSettingsCardProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      contrasenaActual: '',
      nuevaContrasena: '',
      confirmarContrasena: '',
    },
  })

  const handleFormSubmit = async (values: ChangePasswordFormValues) => {
    const res = await onSave({
      contrasenaActual: values.contrasenaActual,
      nuevaContrasena: values.nuevaContrasena,
    })
    if (res?.ok) {
      reset()
    }
  }

  return (
    <Card className="p-6 space-y-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
          <Lock className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-lg font-bold text-[#0a1f4d]">Cambiar contraseña</h2>
          <p className="text-sm text-[#4a5d80]">
            Tu clave se cifra localmente con PBKDF2 en este equipo.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4">
        <AuthFeedbackBanner feedback={feedback} />

        <div className="space-y-1.5">
          <Label htmlFor="pwd-actual">Contraseña actual</Label>
          <PasswordField
            id="pwd-actual"
            autoComplete="current-password"
            placeholder="Tu contraseña actual"
            hasError={Boolean(errors.contrasenaActual)}
            aria-describedby={errors.contrasenaActual ? 'pwd-actual-error' : undefined}
            {...register('contrasenaActual')}
          />
          {errors.contrasenaActual && (
            <p id="pwd-actual-error" className="text-xs font-medium text-red-600">
              {errors.contrasenaActual.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pwd-nueva">Nueva contraseña (mínimo 8 caracteres)</Label>
          <PasswordField
            id="pwd-nueva"
            autoComplete="new-password"
            placeholder="Mínimo 8 caracteres"
            hasError={Boolean(errors.nuevaContrasena)}
            aria-describedby={errors.nuevaContrasena ? 'pwd-nueva-error' : undefined}
            {...register('nuevaContrasena')}
          />
          {errors.nuevaContrasena && (
            <p id="pwd-nueva-error" className="text-xs font-medium text-red-600">
              {errors.nuevaContrasena.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pwd-confirmar">Confirmar nueva contraseña</Label>
          <PasswordField
            id="pwd-confirmar"
            autoComplete="new-password"
            placeholder="Repite tu nueva contraseña"
            hasError={Boolean(errors.confirmarContrasena)}
            aria-describedby={errors.confirmarContrasena ? 'pwd-confirmar-error' : undefined}
            {...register('confirmarContrasena')}
          />
          {errors.confirmarContrasena && (
            <p id="pwd-confirmar-error" className="text-xs font-medium text-red-600">
              {errors.confirmarContrasena.message}
            </p>
          )}
        </div>

        <Button type="submit" size="sm" isLoading={isSubmitting}>
          {isSubmitting ? 'Actualizando...' : 'Actualizar contraseña'}
        </Button>
      </form>
    </Card>
  )
}
