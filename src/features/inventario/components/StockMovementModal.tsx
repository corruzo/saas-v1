import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/ui/modal'
import type { StockMovementType } from '@/db/types'
import {
  type StockMovementFormValues,
  stockMovementSchema,
} from '@/features/inventario/schemas/inventory.schemas'
import type {
  ProductRecord,
  RegisterMovementInput,
} from '@/features/inventario/types/inventory.types'
import { cn } from '@/lib/utils'

interface StockMovementModalProps {
  product: ProductRecord | null
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (input: RegisterMovementInput) => Promise<{ ok: boolean }>
}

const TYPE_OPTIONS: Array<{ value: StockMovementType; label: string }> = [
  { value: 'entrada', label: 'Entrada (+)' },
  { value: 'salida', label: 'Salida (-)' },
  { value: 'ajuste', label: 'Ajuste exacto' },
]

export function StockMovementModal({
  product,
  isSubmitting,
  onClose,
  onSubmit,
}: StockMovementModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(stockMovementSchema),
    mode: 'onTouched',
    defaultValues: {
      tipo: 'entrada' as StockMovementType,
      cantidad: 1,
      motivo: '',
    },
  })

  useEffect(() => {
    if (product) {
      reset({ tipo: 'entrada', cantidad: 1, motivo: '' })
    }
  }, [product, reset])

  const tipo = useWatch({ control, name: 'tipo' })
  const cantidad = Number(useWatch({ control, name: 'cantidad' }) || 0)

  if (!product) return null

  const resultingStock =
    tipo === 'entrada'
      ? product.stockActual + cantidad
      : tipo === 'salida'
        ? product.stockActual - cantidad
        : cantidad

  const handleFormSubmit = async (values: StockMovementFormValues) => {
    const res = await onSubmit({
      productoId: product.id,
      tipo: values.tipo,
      cantidad: values.cantidad,
      motivo: values.motivo,
    })
    if (res.ok) onClose()
  }

  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      title="Registrar movimiento de stock"
      description={`${product.nombre} · Stock actual: ${product.stockActual} ${product.unidad}(s)`}
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4">
        <div className="space-y-2">
          <Label>Tipo de movimiento</Label>
          <div className="grid grid-cols-3 gap-2">
            {TYPE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setValue('tipo', opt.value, { shouldValidate: true })}
                className={cn(
                  'rounded-full border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer',
                  tipo === opt.value
                    ? 'border-[#0066ff] bg-[#eef5ff] text-[#0066ff]'
                    : 'border-[#e3e8f2] bg-white text-[#4a5d80] hover:bg-[#f4f6fa]',
                )}
                aria-pressed={tipo === opt.value}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="mov-cantidad">
            {tipo === 'ajuste' ? 'Nuevo stock exacto' : 'Cantidad'}
          </Label>
          <Input
            id="mov-cantidad"
            type="number"
            step="1"
            min={tipo === 'ajuste' ? '0' : '1'}
            hasError={Boolean(errors.cantidad)}
            {...register('cantidad')}
          />
          {errors.cantidad && (
            <p className="text-xs font-medium text-red-600">{errors.cantidad.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="mov-motivo">Motivo</Label>
          <Input
            id="mov-motivo"
            placeholder="Ej. Compra a proveedor, Merma, Conteo físico"
            hasError={Boolean(errors.motivo)}
            {...register('motivo')}
          />
          {errors.motivo && (
            <p className="text-xs font-medium text-red-600">{errors.motivo.message}</p>
          )}
        </div>

        <div className="rounded-xl border border-[#e3e8f2] bg-[#f4f6fa] px-4 py-3 text-xs font-semibold text-[#4a5d80] flex items-center justify-between">
          <span>Stock resultante:</span>
          <span
            className={
              resultingStock < 0 ? 'text-red-600 font-bold' : 'text-[#0a1f4d] font-bold text-sm'
            }
          >
            {product.stockActual} → {Number.isFinite(resultingStock) ? resultingStock : '—'}{' '}
            {product.unidad}(s)
          </span>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>
            {isSubmitting ? 'Registrando...' : 'Guardar movimiento'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
