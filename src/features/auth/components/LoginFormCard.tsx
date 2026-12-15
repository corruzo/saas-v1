import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import { PasswordField } from '@/features/auth/components/PasswordField'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import { type LoginFormValues, loginSchema } from '@/features/auth/schemas/auth.schemas'
import type { AuthView } from '@/features/auth/types/auth.types'

interface LoginFormCardProps {
  isSubmitting: boolean
  feedback: AuthFeedback | null
  onSubmit: (values: LoginFormValues) => Promise<unknown>
  onSwitchView: (view: AuthView) => void
}

export function LoginFormCard({
  isSubmitting,
  feedback,
  onSubmit,
  onSwitchView,
}: LoginFormCardProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      correo: '',
      contrasena: '',
    },
  })

  return (
    <Card className="w-full p-6 sm:p-8">
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold tracking-tight text-[#0a1f4d]">
          Inicia sesión
        </h2>
        <p className="mt-1.5 text-sm text-[#4a5d80]">
          Accede a tu barra y punto de venta local.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <AuthFeedbackBanner feedback={feedback} />

        <div className="space-y-1.5">
          <Label htmlFor="login-correo">Correo</Label>
          <Input
            id="login-correo"
            type="email"
            autoComplete="email"
            placeholder="carlos@tubodegon.com"
            hasError={Boolean(errors.correo)}
            aria-describedby={errors.correo ? 'login-correo-error' : undefined}
            {...register('correo')}
          />
          {errors.correo && (
            <p id="login-correo-error" className="text-xs font-medium text-red-600">
              {errors.correo.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="login-contrasena">Contraseña</Label>
            <button
              type="button"
              onClick={() => onSwitchView('recover')}
              className="text-xs font-semibold text-[#0066ff] hover:underline focus-visible:outline-2 focus-visible:outline-[#0066ff] rounded"
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>
          <PasswordField
            id="login-contrasena"
            autoComplete="current-password"
            placeholder="Tu contraseña"
            hasError={Boolean(errors.contrasena)}
            aria-describedby={errors.contrasena ? 'login-contrasena-error' : undefined}
            {...register('contrasena')}
          />
          {errors.contrasena && (
            <p id="login-contrasena-error" className="text-xs font-medium text-red-600">
              {errors.contrasena.message}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full mt-2" isLoading={isSubmitting}>
          {isSubmitting ? 'Iniciando sesión...' : 'Iniciar sesión'}
        </Button>
      </form>

      <div className="mt-6 border-t border-[#e3e8f2] pt-5 text-center text-sm text-[#4a5d80]">
        ¿Aún no tienes cuenta?{' '}
        <button
          type="button"
          onClick={() => onSwitchView('register')}
          className="font-semibold text-[#0066ff] hover:underline focus-visible:outline-2 focus-visible:outline-[#0066ff] rounded"
        >
          Crea tu negocio
        </button>
      </div>
    </Card>
  )
}
