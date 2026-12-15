import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/ui/modal'
import { PasswordField } from '@/features/auth/components/PasswordField'
import {
  type ResetUserPasswordFormValues,
  resetUserPasswordSchema,
} from '@/features/usuarios/schemas/users.schemas'
import type {
  ResetUserPasswordInput,
  UserSummary,
} from '@/features/usuarios/types/users.types'

interface ResetUserPasswordModalProps {
  user: UserSummary | null
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (targetId: string, input: ResetUserPasswordInput) => Promise<{ ok: boolean }>
}

export function ResetUserPasswordModal({
  user,
  isSubmitting,
  onClose,
  onSubmit,
}: ResetUserPasswordModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ResetUserPasswordFormValues>({
    resolver: zodResolver(resetUserPasswordSchema),
    mode: 'onTouched',
    defaultValues: { nuevaClave: '' },
  })

  useEffect(() => {
    if (user) {
      reset({ nuevaClave: '' })
    }
  }, [user, reset])

  const handleFormSubmit = async (values: ResetUserPasswordFormValues) => {
    if (!user) return
    const res = await onSubmit(user.id, { nuevaClave: values.nuevaClave })
    if (res.ok) onClose()
  }

  return (
    <Modal
      open={Boolean(user)}
      onClose={onClose}
      title="Gestionar clave de usuario"
      description={
        user ? `Asigna una nueva clave de acceso para ${user.nombre} (${user.correo}).` : undefined
      }
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="usr-reset-clave">Nueva clave (mínimo 8 caracteres)</Label>
          <PasswordField
            id="usr-reset-clave"
            autoComplete="new-password"
            placeholder="Mínimo 8 caracteres"
            hasError={Boolean(errors.nuevaClave)}
            {...register('nuevaClave')}
          />
          {errors.nuevaClave && (
            <p className="text-xs font-medium text-red-600">{errors.nuevaClave.message}</p>
          )}
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Actualizar clave'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
