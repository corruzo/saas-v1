import { z } from 'zod'

export const PRODUCT_UNITS = [
  'Botella',
  'Caja',
  'Unidad',
  'Litro',
  'Paquete',
  'Otro',
] as const

export const MOVEMENT_TYPES = ['entrada', 'salida', 'ajuste'] as const

export const categorySchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, 'La categoría debe tener al menos 2 caracteres.')
    .max(50, 'La categoría no puede superar los 50 caracteres.'),
})

export const productFormSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, 'Ingresa el nombre del producto.')
    .max(100, 'El nombre no puede superar los 100 caracteres.'),
  categoriaId: z.string().optional(),
  codigoBarras: z.string().trim().max(50, 'El código es demasiado largo.').optional(),
  costoUsd: z.coerce
    .number({ error: 'Ingresa un costo válido en USD.' })
    .min(0, 'El costo no puede ser negativo.'),
  precioUsd: z.coerce
    .number({ error: 'Ingresa un precio válido en USD.' })
    .min(0, 'El precio no puede ser negativo.'),
  unidad: z.enum(PRODUCT_UNITS, { error: 'Selecciona una unidad.' }),
  stockInicial: z.coerce
    .number({ error: 'Ingresa una cantidad válida.' })
    .min(0, 'El stock inicial no puede ser negativo.')
    .optional(),
  stockMinimo: z.coerce
    .number({ error: 'Ingresa un stock mínimo válido.' })
    .min(0, 'El stock mínimo no puede ser negativo.'),
})

export const stockMovementSchema = z.object({
  tipo: z.enum(MOVEMENT_TYPES),
  cantidad: z.coerce
    .number({ error: 'Ingresa una cantidad válida.' })
    .min(0, 'La cantidad no puede ser negativa.'),
  motivo: z
    .string()
    .trim()
    .min(2, 'Indica el motivo del movimiento (ej. Compra, Merma, Conteo).')
    .max(160, 'El motivo es demasiado largo.'),
})

export const excelRowSchema = z.object({
  nombre: z.string().trim().min(2, 'Nombre obligatorio (mínimo 2 caracteres).'),
  categoria: z.string().trim().optional(),
  codigoBarras: z.string().trim().optional(),
  costoUsd: z.coerce.number({ error: 'Costo USD inválido.' }).min(0, 'Costo >= 0.'),
  precioUsd: z.coerce.number({ error: 'Precio USD inválido.' }).min(0, 'Precio >= 0.'),
  unidad: z.enum(PRODUCT_UNITS, {
    error: `Unidad inválida (${PRODUCT_UNITS.join(', ')}).`,
  }),
  stockInicial: z.coerce.number({ error: 'Stock inicial inválido.' }).min(0, 'Stock >= 0.'),
  stockMinimo: z.coerce.number({ error: 'Stock mínimo inválido.' }).min(0, 'Mínimo >= 0.'),
})

export type CategoryFormValues = z.infer<typeof categorySchema>
export type ProductFormValues = z.infer<typeof productFormSchema>
export type StockMovementFormValues = z.infer<typeof stockMovementSchema>
