import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import { PasswordField } from '@/features/auth/components/PasswordField'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import {
  type RegisterBusinessFormValues,
  registerBusinessSchema,
} from '@/features/auth/schemas/auth.schemas'
import type { AuthView } from '@/features/auth/types/auth.types'

interface RegisterBusinessCardProps {
  isSubmitting: boolean
  feedback: AuthFeedback | null
  onSubmit: (values: RegisterBusinessFormValues) => Promise<unknown>
  onSwitchView: (view: AuthView) => void
}

export function RegisterBusinessCard({
  isSubmitting,
  feedback,
  onSubmit,
  onSwitchView,
}: RegisterBusinessCardProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterBusinessFormValues>({
    resolver: zodResolver(registerBusinessSchema),
    defaultValues: {
      nombreNegocio: '',
      rif: '',
      nombre: '',
      correo: '',
      contrasena: '',
    },
  })

  return (
    <Card className="w-full p-6 sm:p-8">
      <div className="mb-5">
        <h2 className="font-display text-2xl font-bold tracking-tight text-[#0a1f4d]">
          Crea tu negocio
        </h2>
        <p className="mt-1.5 text-sm text-[#4a5d80]">
          Configura tu bar, bodegón o licorería en segundos.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
        <AuthFeedbackBanner feedback={feedback} />

        <div className="space-y-1.5">
          <Label htmlFor="reg-negocio">Nombre del negocio</Label>
          <Input
            id="reg-negocio"
            placeholder="Bodegón & Barra El Ávila"
            hasError={Boolean(errors.nombreNegocio)}
            aria-describedby={errors.nombreNegocio ? 'reg-negocio-error' : undefined}
            {...register('nombreNegocio')}
          />
          {errors.nombreNegocio && (
            <p id="reg-negocio-error" className="text-xs font-medium text-red-600">
              {errors.nombreNegocio.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-rif">
            RIF <span className="font-normal text-[#4a5d80]">(opcional)</span>
          </Label>
          <Input
            id="reg-rif"
            placeholder="J-12345678-9"
            hasError={Boolean(errors.rif)}
            aria-describedby={errors.rif ? 'reg-rif-error' : undefined}
            {...register('rif')}
          />
          {errors.rif && (
            <p id="reg-rif-error" className="text-xs font-medium text-red-600">
              {errors.rif.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-nombre">Tu nombre</Label>
          <Input
            id="reg-nombre"
            autoComplete="name"
            placeholder="Carlos Méndez"
            hasError={Boolean(errors.nombre)}
            aria-describedby={errors.nombre ? 'reg-nombre-error' : undefined}
            {...register('nombre')}
          />
          {errors.nombre && (
            <p id="reg-nombre-error" className="text-xs font-medium text-red-600">
              {errors.nombre.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-correo">Correo</Label>
          <Input
            id="reg-correo"
            type="email"
            autoComplete="email"
            placeholder="carlos@tubodegon.com"
            hasError={Boolean(errors.correo)}
            aria-describedby={errors.correo ? 'reg-correo-error' : undefined}
            {...register('correo')}
          />
          {errors.correo && (
            <p id="reg-correo-error" className="text-xs font-medium text-red-600">
              {errors.correo.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-contrasena">Contraseña (mínimo 8 caracteres)</Label>
          <PasswordField
            id="reg-contrasena"
            autoComplete="new-password"
            placeholder="Mínimo 8 caracteres"
            hasError={Boolean(errors.contrasena)}
            aria-describedby={errors.contrasena ? 'reg-contrasena-error' : undefined}
            {...register('contrasena')}
          />
          {errors.contrasena && (
            <p id="reg-contrasena-error" className="text-xs font-medium text-red-600">
              {errors.contrasena.message}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full mt-2" isLoading={isSubmitting}>
          {isSubmitting ? 'Creando negocio...' : 'Crear mi negocio'}
        </Button>
      </form>

      <div className="mt-5 border-t border-[#e3e8f2] pt-4 text-center text-sm text-[#4a5d80]">
        ¿Ya tienes cuenta?{' '}
        <button
          type="button"
          onClick={() => onSwitchView('login')}
          className="font-semibold text-[#0066ff] hover:underline focus-visible:outline-2 focus-visible:outline-[#0066ff] rounded"
        >
          Inicia sesión
        </button>
      </div>
    </Card>
  )
}
