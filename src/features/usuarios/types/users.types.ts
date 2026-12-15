import type { UserRole } from '@/db/types'
import type { EntityId } from '@/types/common'

export interface UserSummary {
  id: EntityId
  empresaId: EntityId
  nombre: string
  correo: string
  rol: UserRole
  activo: boolean
  createdAt: string
  updatedAt: string
  createdBy: EntityId
  canDelete: boolean
}

export interface CreateUserInput {
  nombre: string
  correo: string
  clave: string
  rol: UserRole
}

export interface UpdateUserInput {
  nombre: string
  correo: string
  rol: UserRole
}

export interface ResetUserPasswordInput {
  nuevaClave: string
}

export interface UsersResult<T = void> {
  ok: boolean
  message: string
  data?: T
}

export interface UsersRepository {
  listByEmpresa(empresaId: EntityId, actorUsuarioId: EntityId): Promise<UsersResult<UserSummary[]>>
  createUser(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    input: CreateUserInput,
  ): Promise<UsersResult<UserSummary>>
  updateUser(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    targetUsuarioId: EntityId,
    input: UpdateUserInput,
  ): Promise<UsersResult<UserSummary>>
  toggleUserActive(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    targetUsuarioId: EntityId,
    activo: boolean,
  ): Promise<UsersResult>
  deleteUser(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    targetUsuarioId: EntityId,
  ): Promise<UsersResult>
  resetUserPassword(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    targetUsuarioId: EntityId,
    input: ResetUserPasswordInput,
  ): Promise<UsersResult>
}
