import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/ui/modal'
import type { UserRole } from '@/db/types'
import { PasswordField } from '@/features/auth/components/PasswordField'
import {
  type CreateUserFormValues,
  createUserSchema,
  type UpdateUserFormValues,
  updateUserSchema,
} from '@/features/usuarios/schemas/users.schemas'
import { getAssignableRoles } from '@/features/usuarios/services/permissions'
import type {
  CreateUserInput,
  UpdateUserInput,
  UserSummary,
} from '@/features/usuarios/types/users.types'
import { cn } from '@/lib/utils'

interface UserFormModalProps {
  open: boolean
  actorRol: UserRole
  editingUser: UserSummary | null
  isSubmitting: boolean
  onClose: () => void
  onCreate: (input: CreateUserInput) => Promise<{ ok: boolean }>
  onUpdate: (targetId: string, input: UpdateUserInput) => Promise<{ ok: boolean }>
}

export function UserFormModal({
  open,
  actorRol,
  editingUser,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: UserFormModalProps) {
  const isEditing = Boolean(editingUser)
  const assignableRoles = getAssignableRoles(actorRol)

  const createForm = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    mode: 'onTouched',
    defaultValues: {
      nombre: '',
      correo: '',
      clave: '',
      rol: 'Cajero',
    },
  })

  const editForm = useForm<UpdateUserFormValues>({
    resolver: zodResolver(updateUserSchema),
    mode: 'onTouched',
    defaultValues: {
      nombre: '',
      correo: '',
      rol: 'Cajero',
    },
  })

  useEffect(() => {
    if (!open) return
    if (editingUser) {
      editForm.reset({
        nombre: editingUser.nombre,
        correo: editingUser.correo,
        rol: editingUser.rol,
      })
    } else {
      createForm.reset({
        nombre: '',
        correo: '',
        clave: '',
        rol: 'Cajero',
      })
    }
  }, [open, editingUser, createForm, editForm])

  const createSelectedRol = useWatch({ control: createForm.control, name: 'rol' })
  const editSelectedRol = useWatch({ control: editForm.control, name: 'rol' })

  const handleCreateSubmit = async (values: CreateUserFormValues) => {
    const res = await onCreate({
      nombre: values.nombre,
      correo: values.correo,
      clave: values.clave,
      rol: values.rol as UserRole,
    })
    if (res.ok) onClose()
  }

  const handleEditSubmit = async (values: UpdateUserFormValues) => {
    if (!editingUser) return
    const res = await onUpdate(editingUser.id, {
      nombre: values.nombre,
      correo: values.correo,
      rol: values.rol as UserRole,
    })
    if (res.ok) onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar usuario' : 'Nuevo usuario'}
      description={
        isEditing
          ? 'Actualiza el nombre, correo o rol de este usuario.'
          : 'Registra un usuario para tu equipo con su correo, clave y rol.'
      }
      maxWidthClass="max-w-lg"
    >
      {isEditing ? (
        <form onSubmit={editForm.handleSubmit(handleEditSubmit)} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="usr-edit-nombre">Nombre y apellido</Label>
            <Input
              id="usr-edit-nombre"
              placeholder="María Pérez"
              hasError={Boolean(editForm.formState.errors.nombre)}
              {...editForm.register('nombre')}
            />
            {editForm.formState.errors.nombre && (
              <p className="text-xs font-medium text-red-600">
                {editForm.formState.errors.nombre.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="usr-edit-correo">Correo</Label>
            <Input
              id="usr-edit-correo"
              type="email"
              placeholder="maria@tubodegon.com"
              hasError={Boolean(editForm.formState.errors.correo)}
              {...editForm.register('correo')}
            />
            {editForm.formState.errors.correo && (
              <p className="text-xs font-medium text-red-600">
                {editForm.formState.errors.correo.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Rol</Label>
            <div className="flex flex-wrap gap-2">
              {assignableRoles.map((rol) => (
                <button
                  key={rol}
                  type="button"
                  onClick={() => editForm.setValue('rol', rol, { shouldValidate: true })}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    editSelectedRol === rol
                      ? 'border-[#0066ff] bg-[#eef5ff] text-[#0066ff]'
                      : 'border-[#e3e8f2] bg-white text-[#4a5d80] hover:bg-[#f4f6fa]',
                  )}
                  aria-pressed={editSelectedRol === rol}
                >
                  {rol}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              {isSubmitting ? 'Guardando...' : 'Guardar cambios'}
            </Button>
          </div>
        </form>
      ) : (
        <form
          onSubmit={createForm.handleSubmit(handleCreateSubmit)}
          noValidate
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="usr-create-nombre">Nombre y apellido</Label>
            <Input
              id="usr-create-nombre"
              placeholder="María Pérez"
              hasError={Boolean(createForm.formState.errors.nombre)}
              {...createForm.register('nombre')}
            />
            {createForm.formState.errors.nombre && (
              <p className="text-xs font-medium text-red-600">
                {createForm.formState.errors.nombre.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="usr-create-correo">Correo</Label>
            <Input
              id="usr-create-correo"
              type="email"
              placeholder="maria@tubodegon.com"
              hasError={Boolean(createForm.formState.errors.correo)}
              {...createForm.register('correo')}
            />
            {createForm.formState.errors.correo && (
              <p className="text-xs font-medium text-red-600">
                {createForm.formState.errors.correo.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="usr-create-clave">Clave (mínimo 8 caracteres)</Label>
            <PasswordField
              id="usr-create-clave"
              autoComplete="new-password"
              placeholder="Mínimo 8 caracteres"
              hasError={Boolean(createForm.formState.errors.clave)}
              {...createForm.register('clave')}
            />
            {createForm.formState.errors.clave && (
              <p className="text-xs font-medium text-red-600">
                {createForm.formState.errors.clave.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Rol</Label>
            <div className="flex flex-wrap gap-2">
              {assignableRoles.map((rol) => (
                <button
                  key={rol}
                  type="button"
                  onClick={() => createForm.setValue('rol', rol, { shouldValidate: true })}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    createSelectedRol === rol
                      ? 'border-[#0066ff] bg-[#eef5ff] text-[#0066ff]'
                      : 'border-[#e3e8f2] bg-white text-[#4a5d80] hover:bg-[#f4f6fa]',
                  )}
                  aria-pressed={createSelectedRol === rol}
                >
                  {rol}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              {isSubmitting ? 'Creando...' : 'Crear usuario'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
