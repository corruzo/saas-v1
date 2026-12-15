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
