import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import { PasswordField } from '@/features/auth/components/PasswordField'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import {
  type RecoverPasswordFormValues,
  recoverPasswordSchema,
} from '@/features/auth/schemas/auth.schemas'
import type { RecoverPasswordInput } from '@/features/auth/types/auth.types'

interface RecoverPasswordCardProps {
  isSubmitting: boolean
  feedback: AuthFeedback | null
  onSubmit: (values: RecoverPasswordInput) => Promise<unknown>
  onSwitchView: (view: 'login' | 'recover') => void
}

export function RecoverPasswordCard({
  isSubmitting,
  feedback,
  onSubmit,
  onSwitchView,
}: RecoverPasswordCardProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RecoverPasswordFormValues>({
    resolver: zodResolver(recoverPasswordSchema),
    defaultValues: {
      correo: '',
      recoveryCode: '',
      nuevaContrasena: '',
      confirmarContrasena: '',
    },
  })

  const handleFormSubmit = async (values: RecoverPasswordFormValues) => {
    const result = (await onSubmit({
      correo: values.correo,
      recoveryCode: values.recoveryCode,
      nuevaContrasena: values.nuevaContrasena,
    })) as { ok?: boolean } | undefined

    if (result?.ok) {
      reset()
    }
  }

  return (
    <Card className="w-full p-6 sm:p-8">
      <div className="mb-5">
        <h2 className="font-display text-2xl font-bold tracking-tight text-[#0a1f4d]">
          Recuperar contraseña
        </h2>
        <p className="mt-1.5 text-sm text-[#4a5d80]">
          Usa el código de recuperación que guardaste al configurar tu local.
        </p>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-3.5">
        <AuthFeedbackBanner feedback={feedback} />

        <div className="space-y-1.5">
          <Label htmlFor="recover-correo">Correo electrónico</Label>
          <Input
            id="recover-correo"
            type="email"
            autoComplete="email"
            placeholder="carlos@tubodegon.com"
            hasError={Boolean(errors.correo)}
            aria-describedby={errors.correo ? 'recover-correo-error' : undefined}
            {...register('correo')}
          />
          {errors.correo && (
            <p id="recover-correo-error" className="text-xs font-medium text-red-600">
              {errors.correo.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="recover-codigo">Código de recuperación</Label>
          <Input
            id="recover-codigo"
            placeholder="BRINDO-XXXX-XXXX-XXXX"
            className="font-mono uppercase"
            hasError={Boolean(errors.recoveryCode)}
            aria-describedby={errors.recoveryCode ? 'recover-codigo-error' : undefined}
            {...register('recoveryCode')}
          />
          {errors.recoveryCode && (
            <p id="recover-codigo-error" className="text-xs font-medium text-red-600">
              {errors.recoveryCode.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="recover-nueva">Nueva contraseña (mínimo 8 caracteres)</Label>
          <PasswordField
            id="recover-nueva"
            autoComplete="new-password"
            placeholder="Mínimo 8 caracteres"
            hasError={Boolean(errors.nuevaContrasena)}
            aria-describedby={errors.nuevaContrasena ? 'recover-nueva-error' : undefined}
            {...register('nuevaContrasena')}
          />
          {errors.nuevaContrasena && (
            <p id="recover-nueva-error" className="text-xs font-medium text-red-600">
              {errors.nuevaContrasena.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="recover-confirmar">Confirmar nueva contraseña</Label>
          <PasswordField
            id="recover-confirmar"
            autoComplete="new-password"
            placeholder="Repite tu nueva contraseña"
            hasError={Boolean(errors.confirmarContrasena)}
            aria-describedby={errors.confirmarContrasena ? 'recover-confirmar-error' : undefined}
            {...register('confirmarContrasena')}
          />
          {errors.confirmarContrasena && (
            <p id="recover-confirmar-error" className="text-xs font-medium text-red-600">
              {errors.confirmarContrasena.message}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full mt-2" isLoading={isSubmitting}>
          {isSubmitting ? 'Actualizando contraseña...' : 'Restablecer contraseña'}
        </Button>
      </form>

      <div className="mt-5 border-t border-[#e3e8f2] pt-4 text-center">
        <button
          type="button"
          onClick={() => onSwitchView('login')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0066ff] hover:underline focus-visible:outline-2 focus-visible:outline-[#0066ff] rounded cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Volver a iniciar sesión
        </button>
      </div>
    </Card>
  )
}
