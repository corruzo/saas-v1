import { zodResolver } from '@hookform/resolvers/zod'
import { User } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import type { AuthSession } from '@/features/auth/types/auth.types'
import {
  type UpdateProfileFormValues,
  updateProfileSchema,
} from '@/features/configuracion/schemas/settings.schemas'
import type { UpdateProfileInput } from '@/features/configuracion/types/settings.types'

interface ProfileSettingsCardProps {
  session: AuthSession
  isSubmitting: boolean
  feedback: AuthFeedback | null
  onSave: (values: UpdateProfileInput) => Promise<unknown>
}

export function ProfileSettingsCard({
  session,
  isSubmitting,
  feedback,
  onSave,
}: ProfileSettingsCardProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    values: {
      nombre: session.nombreUsuario,
      correo: session.correo,
    },
  })

  return (
    <Card className="p-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff]">
            <User className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0a1f4d]">Mi perfil</h2>
            <p className="text-sm text-[#4a5d80]">Actualiza tu nombre y correo de acceso.</p>
          </div>
        </div>
        <Badge variant="info">{session.rol}</Badge>
      </div>

      <form onSubmit={handleSubmit(onSave)} noValidate className="space-y-4">
        <AuthFeedbackBanner feedback={feedback} />

        <div className="space-y-1.5">
          <Label htmlFor="profile-nombre">Nombre completo</Label>
          <Input
            id="profile-nombre"
            hasError={Boolean(errors.nombre)}
            aria-describedby={errors.nombre ? 'profile-nombre-error' : undefined}
            {...register('nombre')}
          />
          {errors.nombre && (
            <p id="profile-nombre-error" className="text-xs font-medium text-red-600">
              {errors.nombre.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-correo">Correo electrónico</Label>
          <Input
            id="profile-correo"
            type="email"
            hasError={Boolean(errors.correo)}
            aria-describedby={errors.correo ? 'profile-correo-error' : undefined}
            {...register('correo')}
          />
          {errors.correo && (
            <p id="profile-correo-error" className="text-xs font-medium text-red-600">
              {errors.correo.message}
            </p>
          )}
        </div>

        <Button type="submit" size="sm" isLoading={isSubmitting}>
          {isSubmitting ? 'Guardando...' : 'Guardar perfil'}
        </Button>
      </form>
    </Card>
  )
}
