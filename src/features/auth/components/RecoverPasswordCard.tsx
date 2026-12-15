import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import {
  type RecoverPasswordFormValues,
  recoverPasswordSchema,
} from '@/features/auth/schemas/auth.schemas'
import type { AuthView } from '@/features/auth/types/auth.types'

interface RecoverPasswordCardProps {
  isSubmitting: boolean
  feedback: AuthFeedback | null
  onSubmit: (values: RecoverPasswordFormValues) => Promise<unknown>
  onSwitchView: (view: AuthView) => void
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
    formState: { errors },
  } = useForm<RecoverPasswordFormValues>({
    resolver: zodResolver(recoverPasswordSchema),
    defaultValues: {
      correo: '',
    },
  })

  return (
    <Card className="w-full p-6 sm:p-8">
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold tracking-tight text-[#0a1f4d]">
          Recuperar contraseña
        </h2>
        <p className="mt-1.5 text-sm text-[#4a5d80]">
          Ingresa el correo de tu cuenta para verificar el acceso local.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <AuthFeedbackBanner feedback={feedback} />

        <div className="space-y-1.5">
          <Label htmlFor="recover-correo">Correo</Label>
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

        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          {isSubmitting ? 'Verificando...' : 'Continuar'}
        </Button>
      </form>

      <div className="mt-6 border-t border-[#e3e8f2] pt-5 text-center">
        <button
          type="button"
          onClick={() => onSwitchView('login')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0066ff] hover:underline focus-visible:outline-2 focus-visible:outline-[#0066ff] rounded"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Volver a iniciar sesión
        </button>
      </div>
    </Card>
  )
}
