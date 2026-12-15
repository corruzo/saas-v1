import { z } from 'zod'
import { type BrindoDatabase, brindoDb } from '@/db/brindoDb'
import type {
  CategoriaEntity,
  ContactoEntity,
  EmpresaEntity,
  MovimientoStockEntity,
  ProductoEntity,
  UsuarioEntity,
} from '@/db/types'
import { BUSINESS_TYPES } from '@/features/auth/schemas/auth.schemas'

const USER_ROLES = ['Propietario', 'Administrador', 'Cajero', 'Barman', 'Solo lectura'] as const
const PRODUCT_UNITS = ['Botella', 'Caja', 'Unidad', 'Litro', 'Paquete', 'Otro'] as const
const MOVEMENT_TYPES = ['entrada', 'salida', 'ajuste'] as const

const baseEntityFields = {
  id: z.string().min(1),
  empresaId: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
  createdBy: z.string().min(1),
}

const empresaBackupSchema = z.object({
  ...baseEntityFields,
  nombre: z.string().min(1),
  tipoNegocio: z.enum(BUSINESS_TYPES),
  rif: z.string().optional(),
  telefono: z.string().optional(),
  direccion: z.string().optional(),
  recoveryCodeHash: z.string().min(1),
  recoveryCodeSalt: z.string().min(1),
})

const usuarioBackupSchema = z.object({
  ...baseEntityFields,
  nombre: z.string().min(1),
  correo: z.string().email(),
  passwordHash: z.string().min(1),
  passwordSalt: z.string().min(1),
  rol: z.enum(USER_ROLES),
  activo: z.boolean(),
})

const contactoBackupSchema = z.object({
  ...baseEntityFields,
  nombre: z.string().min(1),
  documento: z.string().optional(),
  telefono: z.string().optional(),
  correo: z.string().optional(),
  direccion: z.string().optional(),
  notas: z.string().optional(),
  esCliente: z.boolean(),
  esProveedor: z.boolean(),
})

const categoriaBackupSchema = z.object({
  ...baseEntityFields,
  nombre: z.string().min(1),
})

const productoBackupSchema = z.object({
  ...baseEntityFields,
  categoriaId: z.string().optional(),
  nombre: z.string().min(1),
  codigoBarras: z.string().optional(),
  costoCents: z.number().int(),
  precioCents: z.number().int(),
  unidad: z.enum(PRODUCT_UNITS),
  stockActual: z.number(),
  stockMinimo: z.number(),
  activo: z.boolean(),
})

const movimientoBackupSchema = z.object({
  ...baseEntityFields,
  productoId: z.string().min(1),
  tipo: z.enum(MOVEMENT_TYPES),
  cantidad: z.number(),
  stockAnterior: z.number(),
  stockNuevo: z.number(),
  motivo: z.string().min(1),
})

export const brindoBackupSchema = z.object({
  app: z.literal('Brindo POS'),
  version: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  exportedAt: z.string().min(1),
  data: z.object({
    empresas: z.array(empresaBackupSchema).min(1, 'El respaldo no contiene ninguna empresa.'),
    usuarios: z.array(usuarioBackupSchema).min(1, 'El respaldo no contiene usuarios.'),
    contactos: z.array(contactoBackupSchema).optional(),
    categorias: z.array(categoriaBackupSchema).optional(),
    productos: z.array(productoBackupSchema).optional(),
    movimientos_stock: z.array(movimientoBackupSchema).optional(),
  }),
})

export type BrindoBackupPayload = z.infer<typeof brindoBackupSchema>

export async function exportLocalBackup(db: BrindoDatabase = brindoDb): Promise<BrindoBackupPayload> {
  const [empresas, usuarios, contactos, categorias, productos, movimientos_stock] =
    await Promise.all([
      db.empresas.toArray(),
      db.usuarios.toArray(),
      db.contactos.toArray(),
      db.categorias.toArray(),
      db.productos.toArray(),
      db.movimientos_stock.toArray(),
    ])

  return {
    app: 'Brindo POS',
    version: 3,
    exportedAt: new Date().toISOString(),
    data: {
      empresas,
      usuarios,
      contactos,
      categorias,
      productos,
      movimientos_stock,
    },
  }
}

export async function importLocalBackup(
  rawJson: string,
  db: BrindoDatabase = brindoDb,
): Promise<{
  empresasCount: number
  usuariosCount: number
  contactosCount: number
  productosCount: number
}> {
  let parsed: unknown
  try {
    parsed = JSON.parse(rawJson)
  } catch {
    throw new Error('El archivo seleccionado no es un JSON válido.')
  }

  const validation = brindoBackupSchema.safeParse(parsed)
  if (!validation.success) {
    throw new Error('El archivo no corresponde a un respaldo válido de Brindo POS.')
  }

  const {
    empresas,
    usuarios,
    contactos = [],
    categorias = [],
    productos = [],
    movimientos_stock = [],
  } = validation.data.data

  await db.transaction(
    'rw',
    [db.empresas, db.usuarios, db.sesiones, db.contactos, db.categorias, db.productos, db.movimientos_stock],
    async () => {
      await db.sesiones.clear()
      await db.movimientos_stock.clear()
      await db.productos.clear()
      await db.categorias.clear()
      await db.contactos.clear()
      await db.usuarios.clear()
      await db.empresas.clear()

      await db.empresas.bulkAdd(empresas as EmpresaEntity[])
      await db.usuarios.bulkAdd(usuarios as UsuarioEntity[])
      if (contactos.length > 0) await db.contactos.bulkAdd(contactos as ContactoEntity[])
      if (categorias.length > 0) await db.categorias.bulkAdd(categorias as CategoriaEntity[])
      if (productos.length > 0) await db.productos.bulkAdd(productos as ProductoEntity[])
      if (movimientos_stock.length > 0) {
        await db.movimientos_stock.bulkAdd(movimientos_stock as MovimientoStockEntity[])
      }
    },
  )

  return {
    empresasCount: empresas.length,
    usuariosCount: usuarios.length,
    contactosCount: contactos.length,
    productosCount: productos.length,
  }
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
