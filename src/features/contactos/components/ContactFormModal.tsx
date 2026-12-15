import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/ui/modal'
import { type ContactFormValues, contactSchema } from '@/features/contactos/schemas/contacts.schemas'
import type { ContactInput, ContactRecord } from '@/features/contactos/types/contacts.types'
import { cn } from '@/lib/utils'

interface ContactFormModalProps {
  open: boolean
  editingContact: ContactRecord | null
  isSubmitting: boolean
  onClose: () => void
  onCreate: (input: ContactInput) => Promise<{ ok: boolean }>
  onUpdate: (contactId: string, input: ContactInput) => Promise<{ ok: boolean }>
}

export function ContactFormModal({
  open,
  editingContact,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: ContactFormModalProps) {
  const isEditing = Boolean(editingContact)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    mode: 'onTouched',
    defaultValues: {
      nombre: '',
      documento: '',
      telefono: '',
      correo: '',
      direccion: '',
      notas: '',
      esCliente: true,
      esProveedor: false,
    },
  })

  useEffect(() => {
    if (!open) return
    if (editingContact) {
      reset({
        nombre: editingContact.nombre,
        documento: editingContact.documento ?? '',
        telefono: editingContact.telefono ?? '',
        correo: editingContact.correo ?? '',
        direccion: editingContact.direccion ?? '',
        notas: editingContact.notas ?? '',
        esCliente: editingContact.esCliente,
        esProveedor: editingContact.esProveedor,
      })
    } else {
      reset({
        nombre: '',
        documento: '',
        telefono: '',
        correo: '',
        direccion: '',
        notas: '',
        esCliente: true,
        esProveedor: false,
      })
    }
  }, [open, editingContact, reset])

  const esCliente = useWatch({ control, name: 'esCliente' })
  const esProveedor = useWatch({ control, name: 'esProveedor' })

  const handleFormSubmit = async (values: ContactFormValues) => {
    const res = editingContact
      ? await onUpdate(editingContact.id, values)
      : await onCreate(values)
    if (res.ok) onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar contacto' : 'Nuevo contacto'}
      description="Un contacto puede ser cliente, proveedor o ambos."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4">
        <div className="space-y-2">
          <Label>Tipo de contacto</Label>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setValue('esCliente', !esCliente, { shouldValidate: true })}
              className={cn(
                'rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                esCliente
                  ? 'border-[#0066ff] bg-[#eef5ff] text-[#0066ff]'
                  : 'border-[#e3e8f2] bg-white text-[#4a5d80] hover:bg-[#f4f6fa]',
              )}
              aria-pressed={esCliente}
            >
              Cliente
            </button>
            <button
              type="button"
              onClick={() => setValue('esProveedor', !esProveedor, { shouldValidate: true })}
              className={cn(
                'rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                esProveedor
                  ? 'border-[#0066ff] bg-[#eef5ff] text-[#0066ff]'
                  : 'border-[#e3e8f2] bg-white text-[#4a5d80] hover:bg-[#f4f6fa]',
              )}
              aria-pressed={esProveedor}
            >
              Proveedor
            </button>
          </div>
          {errors.esCliente && (
            <p className="text-xs font-medium text-red-600">{errors.esCliente.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="cnt-nombre">Nombre o razón social</Label>
          <Input
            id="cnt-nombre"
            placeholder="Distribuidora Polar C.A. / Juan Gómez"
            hasError={Boolean(errors.nombre)}
            {...register('nombre')}
          />
          {errors.nombre && (
            <p className="text-xs font-medium text-red-600">{errors.nombre.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cnt-documento">
              RIF / Cédula <span className="font-normal text-[#4a5d80]">(opcional)</span>
            </Label>
            <Input
              id="cnt-documento"
              placeholder="V-12345678 / J-12345678-9"
              hasError={Boolean(errors.documento)}
              {...register('documento')}
            />
            {errors.documento && (
              <p className="text-xs font-medium text-red-600">{errors.documento.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cnt-telefono">
              Teléfono <span className="font-normal text-[#4a5d80]">(opcional)</span>
            </Label>
            <Input
              id="cnt-telefono"
              type="tel"
              placeholder="0414-0000000"
              hasError={Boolean(errors.telefono)}
              {...register('telefono')}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cnt-correo">
              Correo <span className="font-normal text-[#4a5d80]">(opcional)</span>
            </Label>
            <Input
              id="cnt-correo"
              type="email"
              placeholder="contacto@empresa.com"
              hasError={Boolean(errors.correo)}
              {...register('correo')}
            />
            {errors.correo && (
              <p className="text-xs font-medium text-red-600">{errors.correo.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cnt-direccion">
              Dirección <span className="font-normal text-[#4a5d80]">(opcional)</span>
            </Label>
            <Input
              id="cnt-direccion"
              placeholder="Av. Principal, Caracas"
              hasError={Boolean(errors.direccion)}
              {...register('direccion')}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="cnt-notas">
            Notas <span className="font-normal text-[#4a5d80]">(opcional)</span>
          </Label>
          <Input
            id="cnt-notas"
            placeholder="Días de despacho, crédito o preferencias"
            hasError={Boolean(errors.notas)}
            {...register('notas')}
          />
          {errors.notas && (
            <p className="text-xs font-medium text-red-600">{errors.notas.message}</p>
          )}
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>
            {isSubmitting ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Registrar contacto'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
