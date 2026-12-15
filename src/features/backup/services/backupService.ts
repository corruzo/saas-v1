import { z } from 'zod'
import { type BrindoDatabase, brindoDb } from '@/db/brindoDb'
import type {
  CategoriaEntity,
  ContactoEntity,
  DespachoEntity,
  EmpresaEntity,
  MovimientoStockEntity,
  OrdenItemEntity,
  OrdenVentaEntity,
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

const ordenBackupSchema = z.object({
  ...baseEntityFields,
  numeroOrden: z.number().int(),
  canal: z.enum(['barra', 'llevar']),
  mesaOReferencia: z.string().optional(),
  clienteId: z.string().optional(),
  clienteNombre: z.string().optional(),
  metodoPago: z.enum(['efectivo_usd', 'zelle', 'tarjeta', 'mixto']),
  totalCents: z.number().int(),
  estadoDespacho: z.enum(['pendiente', 'parcial', 'despachado']),
  notas: z.string().optional(),
})

const ordenItemBackupSchema = z.object({
  ...baseEntityFields,
  ordenId: z.string().min(1),
  productoId: z.string().min(1),
  nombreProducto: z.string().min(1),
  unidad: z.enum(PRODUCT_UNITS),
  precioUnitarioCents: z.number().int(),
  cantidadPagada: z.number(),
  cantidadDespachada: z.number(),
  subtotalCents: z.number().int(),
})

const despachoBackupSchema = z.object({
  ...baseEntityFields,
  ordenId: z.string().min(1),
  ordenItemId: z.string().min(1),
  productoId: z.string().min(1),
  nombreProducto: z.string().min(1),
  cantidad: z.number(),
  nota: z.string().optional(),
})

export const brindoBackupSchema = z.object({
  app: z.literal('Brindo POS'),
  version: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  exportedAt: z.string().min(1),
  data: z.object({
    empresas: z.array(empresaBackupSchema).min(1, 'El respaldo no contiene ninguna empresa.'),
    usuarios: z.array(usuarioBackupSchema).min(1, 'El respaldo no contiene usuarios.'),
    contactos: z.array(contactoBackupSchema).optional(),
    categorias: z.array(categoriaBackupSchema).optional(),
    productos: z.array(productoBackupSchema).optional(),
    movimientos_stock: z.array(movimientoBackupSchema).optional(),
    ordenes: z.array(ordenBackupSchema).optional(),
    orden_items: z.array(ordenItemBackupSchema).optional(),
    despachos: z.array(despachoBackupSchema).optional(),
  }),
})

export type BrindoBackupPayload = z.infer<typeof brindoBackupSchema>

export async function exportLocalBackup(db: BrindoDatabase = brindoDb): Promise<BrindoBackupPayload> {
  const [empresas, usuarios, contactos, categorias, productos, movimientos_stock, ordenes, orden_items, despachos] =
    await Promise.all([
      db.empresas.toArray(),
      db.usuarios.toArray(),
      db.contactos.toArray(),
      db.categorias.toArray(),
      db.productos.toArray(),
      db.movimientos_stock.toArray(),
      db.ordenes.toArray(),
      db.orden_items.toArray(),
      db.despachos.toArray(),
    ])

  return {
    app: 'Brindo POS',
    version: 4,
    exportedAt: new Date().toISOString(),
    data: {
      empresas,
      usuarios,
      contactos,
      categorias,
      productos,
      movimientos_stock,
      ordenes,
      orden_items,
      despachos,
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
    ordenes = [],
    orden_items = [],
    despachos = [],
  } = validation.data.data

  await db.transaction(
    'rw',
    [
      db.empresas,
      db.usuarios,
      db.sesiones,
      db.contactos,
      db.categorias,
      db.productos,
      db.movimientos_stock,
      db.ordenes,
      db.orden_items,
      db.despachos,
    ],
    async () => {
      await db.sesiones.clear()
      await db.despachos.clear()
      await db.orden_items.clear()
      await db.ordenes.clear()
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
      if (ordenes.length > 0) await db.ordenes.bulkAdd(ordenes as OrdenVentaEntity[])
      if (orden_items.length > 0) await db.orden_items.bulkAdd(orden_items as OrdenItemEntity[])
      if (despachos.length > 0) await db.despachos.bulkAdd(despachos as DespachoEntity[])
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
