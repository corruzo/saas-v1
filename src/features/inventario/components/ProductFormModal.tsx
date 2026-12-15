import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/ui/modal'
import type { ProductUnit } from '@/db/types'
import {
  PRODUCT_UNITS,
  type ProductFormValues,
  productFormSchema,
} from '@/features/inventario/schemas/inventory.schemas'
import type {
  CategoryRecord,
  CreateProductInput,
  ProductRecord,
  UpdateProductInput,
} from '@/features/inventario/types/inventory.types'
import { centsToDollars, dollarsToCents } from '@/lib/money'
import { cn } from '@/lib/utils'

interface ProductFormModalProps {
  open: boolean
  categories: CategoryRecord[]
  editingProduct: ProductRecord | null
  isSubmitting: boolean
  onClose: () => void
  onCreate: (input: CreateProductInput) => Promise<{ ok: boolean }>
  onUpdate: (productId: string, input: UpdateProductInput) => Promise<{ ok: boolean }>
}

export function ProductFormModal({
  open,
  categories,
  editingProduct,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: ProductFormModalProps) {
  const isEditing = Boolean(editingProduct)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productFormSchema),
    mode: 'onTouched',
    defaultValues: {
      nombre: '',
      categoriaId: '',
      codigoBarras: '',
      costoUsd: 0,
      precioUsd: 0,
      unidad: 'Botella' as ProductUnit,
      stockInicial: 0,
      stockMinimo: 5,
    },
  })

  useEffect(() => {
    if (!open) return
    if (editingProduct) {
      reset({
        nombre: editingProduct.nombre,
        categoriaId: editingProduct.categoriaId ?? '',
        codigoBarras: editingProduct.codigoBarras ?? '',
        costoUsd: centsToDollars(editingProduct.costoCents),
        precioUsd: centsToDollars(editingProduct.precioCents),
        unidad: editingProduct.unidad,
        stockInicial: editingProduct.stockActual,
        stockMinimo: editingProduct.stockMinimo,
      })
    } else {
      reset({
        nombre: '',
        categoriaId: '',
        codigoBarras: '',
        costoUsd: 0,
        precioUsd: 0,
        unidad: 'Botella',
        stockInicial: 0,
        stockMinimo: 5,
      })
    }
  }, [open, editingProduct, reset])

  const selectedUnit = useWatch({ control, name: 'unidad' })

  const handleFormSubmit = async (values: ProductFormValues) => {
    const res = editingProduct
      ? await onUpdate(editingProduct.id, {
          nombre: values.nombre,
          categoriaId: values.categoriaId || undefined,
          codigoBarras: values.codigoBarras,
          costoCents: dollarsToCents(values.costoUsd),
          precioCents: dollarsToCents(values.precioUsd),
          unidad: values.unidad,
          stockMinimo: values.stockMinimo,
        })
      : await onCreate({
          nombre: values.nombre,
          categoriaId: values.categoriaId || undefined,
          codigoBarras: values.codigoBarras,
          costoCents: dollarsToCents(values.costoUsd),
          precioCents: dollarsToCents(values.precioUsd),
          unidad: values.unidad,
          stockInicial: values.stockInicial ?? 0,
          stockMinimo: values.stockMinimo,
        })

    if (res.ok) onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar producto' : 'Nuevo producto'}
      description={
        isEditing
          ? 'Modifica datos y precios en USD. Para cambiar el stock usa Registrar movimiento.'
          : 'Registra un producto con su costo y precio en USD.'
      }
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="prod-nombre">Nombre del producto</Label>
          <Input
            id="prod-nombre"
            placeholder="Ej. Cerveza Polar Pilsen 222ml"
            hasError={Boolean(errors.nombre)}
            {...register('nombre')}
          />
          {errors.nombre && (
            <p className="text-xs font-medium text-red-600">{errors.nombre.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="prod-categoria">Categoría</Label>
            <select
              id="prod-categoria"
              className="flex h-11 w-full rounded-[11px] border border-[#e3e8f2] bg-white px-3.5 text-[15px] text-[#0a1f4d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066ff]/25 focus-visible:border-[#0066ff]"
              {...register('categoriaId')}
            >
              <option value="">Sin categoría</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-barcode">
              Código de barras <span className="font-normal text-[#4a5d80]">(opcional)</span>
            </Label>
            <Input
              id="prod-barcode"
              placeholder="7591000100101"
              hasError={Boolean(errors.codigoBarras)}
              {...register('codigoBarras')}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="prod-costo">Costo (USD)</Label>
            <Input
              id="prod-costo"
              type="number"
              step="0.01"
              min="0"
              hasError={Boolean(errors.costoUsd)}
              {...register('costoUsd')}
            />
            {errors.costoUsd && (
              <p className="text-xs font-medium text-red-600">{errors.costoUsd.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-precio">Precio de venta (USD)</Label>
            <Input
              id="prod-precio"
              type="number"
              step="0.01"
              min="0"
              hasError={Boolean(errors.precioUsd)}
              {...register('precioUsd')}
            />
            {errors.precioUsd && (
              <p className="text-xs font-medium text-red-600">{errors.precioUsd.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label>Unidad</Label>
          <div className="flex flex-wrap gap-2">
            {PRODUCT_UNITS.map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => setValue('unidad', unit, { shouldValidate: true })}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                  selectedUnit === unit
                    ? 'border-[#0066ff] bg-[#eef5ff] text-[#0066ff]'
                    : 'border-[#e3e8f2] bg-white text-[#4a5d80] hover:bg-[#f4f6fa]',
                )}
                aria-pressed={selectedUnit === unit}
              >
                {unit}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {!isEditing && (
            <div className="space-y-1.5">
              <Label htmlFor="prod-stock-inicial">Stock inicial</Label>
              <Input
                id="prod-stock-inicial"
                type="number"
                step="1"
                min="0"
                hasError={Boolean(errors.stockInicial)}
                {...register('stockInicial')}
              />
              {errors.stockInicial && (
                <p className="text-xs font-medium text-red-600">{errors.stockInicial.message}</p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="prod-stock-minimo">Stock mínimo (alerta)</Label>
            <Input
              id="prod-stock-minimo"
              type="number"
              step="1"
              min="0"
              hasError={Boolean(errors.stockMinimo)}
              {...register('stockMinimo')}
            />
            {errors.stockMinimo && (
              <p className="text-xs font-medium text-red-600">{errors.stockMinimo.message}</p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>
            {isSubmitting ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear producto'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
