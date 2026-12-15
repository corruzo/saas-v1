import type { BusinessType } from '@/features/auth/types/auth.types'
import type { BaseEntity, EntityId, MoneyCents } from '@/types/common'

export type UserRole = 'Propietario' | 'Administrador' | 'Cajero' | 'Barman' | 'Solo lectura'

export interface EmpresaEntity extends BaseEntity {
  nombre: string
  tipoNegocio: BusinessType
  rif?: string
  telefono?: string
  direccion?: string
  recoveryCodeHash: string
  recoveryCodeSalt: string
}

export interface UsuarioEntity extends BaseEntity {
  nombre: string
  correo: string
  passwordHash: string
  passwordSalt: string
  rol: UserRole
  activo: boolean
}

export interface SesionEntity extends BaseEntity {
  usuarioId: EntityId
  expiresAt: string
}

export interface ContactoEntity extends BaseEntity {
  nombre: string
  documento?: string
  telefono?: string
  correo?: string
  direccion?: string
  notas?: string
  esCliente: boolean
  esProveedor: boolean
}

export type ProductUnit = 'Botella' | 'Caja' | 'Unidad' | 'Litro' | 'Paquete' | 'Otro'
export type StockMovementType = 'entrada' | 'salida' | 'ajuste'

export interface CategoriaEntity extends BaseEntity {
  nombre: string
}

export interface ProductoEntity extends BaseEntity {
  categoriaId?: EntityId
  nombre: string
  codigoBarras?: string
  costoCents: MoneyCents
  precioCents: MoneyCents
  unidad: ProductUnit
  stockActual: number
  stockMinimo: number
  activo: boolean
}

export interface MovimientoStockEntity extends BaseEntity {
  productoId: EntityId
  tipo: StockMovementType
  cantidad: number
  stockAnterior: number
  stockNuevo: number
  motivo: string
}

export type OrderChannel = 'barra' | 'llevar'
export type PaymentMethod = 'efectivo_usd' | 'zelle' | 'tarjeta' | 'mixto'
export type DispatchStatus = 'pendiente' | 'parcial' | 'despachado'

export interface OrdenVentaEntity extends BaseEntity {
  numeroOrden: number
  canal: OrderChannel
  mesaOReferencia?: string
  clienteId?: EntityId
  clienteNombre?: string
  metodoPago: PaymentMethod
  totalCents: MoneyCents
  estadoDespacho: DispatchStatus
  notas?: string
}

export interface OrdenItemEntity extends BaseEntity {
  ordenId: EntityId
  productoId: EntityId
  nombreProducto: string
  unidad: ProductUnit
  precioUnitarioCents: MoneyCents
  cantidadPagada: number
  cantidadDespachada: number
  subtotalCents: MoneyCents
}

export interface DespachoEntity extends BaseEntity {
  ordenId: EntityId
  ordenItemId: EntityId
  productoId: EntityId
  nombreProducto: string
  cantidad: number
  nota?: string
}
