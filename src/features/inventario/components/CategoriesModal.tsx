import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Pencil, Plus, Tag, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner'
import type { AuthFeedback } from '@/features/auth/hooks/useAuthForms'
import {
  type CategoryFormValues,
  categorySchema,
} from '@/features/inventario/schemas/inventory.schemas'
import type { CategoryRecord } from '@/features/inventario/types/inventory.types'

interface CategoriesModalProps {
  open: boolean
  categories: CategoryRecord[]
  isSubmitting: boolean
  onClose: () => void
  onCreate: (nombre: string) => Promise<{ ok: boolean; message: string }>
  onUpdate: (categoryId: string, nombre: string) => Promise<{ ok: boolean; message: string }>
  onDelete: (categoryId: string) => Promise<{ ok: boolean; message: string }>
}

export function CategoriesModal({
  open,
  categories,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}: CategoriesModalProps) {
  const [feedback, setFeedback] = useState<AuthFeedback | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    mode: 'onTouched',
    defaultValues: { nombre: '' },
  })

  const handleCreate = async (values: CategoryFormValues) => {
    setFeedback(null)
    const res = await onCreate(values.nombre)
    setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
    if (res.ok) reset()
  }

  const handleSaveEdit = async (categoryId: string) => {
    const parsed = categorySchema.safeParse({ nombre: editingName })
    if (!parsed.success) {
      setFeedback({ type: 'error', message: parsed.error.issues[0].message })
      return
    }
    setFeedback(null)
    const res = await onUpdate(categoryId, parsed.data.nombre)
    setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
    if (res.ok) setEditingId(null)
  }

  const handleDelete = async (categoryId: string) => {
    setFeedback(null)
    const res = await onDelete(categoryId)
    setFeedback({ type: res.ok ? 'success' : 'error', message: res.message })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Categorías de inventario"
      description="Organiza tus productos (ej. Cervezas, Ron, Whisky, Snacks)."
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-5">
        <AuthFeedbackBanner feedback={feedback} />

        <form onSubmit={handleSubmit(handleCreate)} noValidate className="flex gap-2 items-start">
          <div className="flex-1 space-y-1">
            <Input
              placeholder="Nueva categoría..."
              hasError={Boolean(errors.nombre)}
              {...register('nombre')}
            />
            {errors.nombre && (
              <p className="text-xs font-medium text-red-600">{errors.nombre.message}</p>
            )}
          </div>
          <Button type="submit" size="sm" className="h-11" isLoading={isSubmitting}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Agregar
          </Button>
        </form>

        {categories.length === 0 ? (
          <EmptyState
            icon={Tag}
            title="Sin categorías"
            description="Crea tu primera categoría para clasificar el inventario."
            className="py-8"
          />
        ) : (
          <ul className="divide-y divide-[#e3e8f2] rounded-2xl border border-[#e3e8f2]">
            {categories.map((cat) => (
              <li key={cat.id} className="flex items-center justify-between gap-2 px-4 py-2.5">
                {editingId === cat.id ? (
                  <div className="flex flex-1 items-center gap-2">
                    <Input
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="h-9 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => void handleSaveEdit(cat.id)}
                      aria-label="Guardar categoría"
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eef5ff] text-[#0066ff] cursor-pointer"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      aria-label="Cancelar edición"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[#4a5d80] hover:bg-[#f4f6fa] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="text-sm font-semibold text-[#0a1f4d]">{cat.nombre}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(cat.id)
                          setEditingName(cat.nombre)
                        }}
                        aria-label={`Editar ${cat.nombre}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[#4a5d80] hover:bg-[#f4f6fa] hover:text-[#0066ff] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(cat.id)}
                        aria-label={`Eliminar ${cat.nombre}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[#4a5d80] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  )
}
