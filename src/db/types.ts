import type { BusinessType } from '@/features/auth/types/auth.types'
import type { BaseEntity, EntityId } from '@/types/common'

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
