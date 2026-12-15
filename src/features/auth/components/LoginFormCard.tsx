import { zodResolver } from '@hookform/resolvers/zod'
import { Store } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import { PasswordField } from '@/features/auth/components/PasswordField'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import { type LoginFormValues, loginSchema } from '@/features/auth/schemas/auth.schemas'
import type { LocalBusinessProfile } from '@/features/auth/types/auth.types'

interface LoginFormCardProps {
  business: LocalBusinessProfile
  defaultEmail?: string
  isSubmitting: boolean
  feedback: AuthFeedback | null
  onSubmit: (values: LoginFormValues) => Promise<unknown>
  onSwitchView: (view: 'login' | 'recover') => void
}

export function LoginFormCard({
  business,
  defaultEmail = '',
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
      correo: defaultEmail,
      contrasena: '',
    },
  })

  return (
    <Card className="w-full p-6 sm:p-8">
      <div className="mb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e3e8f2] bg-[#f4f6fa] px-3.5 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Store className="h-4 w-4 shrink-0 text-[#0066ff]" strokeWidth={1.75} aria-hidden="true" />
            <span className="truncate text-sm font-bold text-[#0a1f4d]">
              {business.nombreNegocio}
            </span>
          </div>
          <Badge variant="info">{business.tipoNegocio}</Badge>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#0a1f4d]">
            Inicia sesión
          </h2>
          <p className="mt-1 text-sm text-[#4a5d80]">
            Ingresa con tu usuario para abrir la estación de venta.
          </p>
        </div>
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
              className="text-xs font-semibold text-[#0066ff] hover:underline focus-visible:outline-2 focus-visible:outline-[#0066ff] rounded cursor-pointer"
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
    </Card>
  )
}
