import type { BusinessType, LocalBusinessProfile } from '@/features/auth/types/auth.types'
import type { EntityId } from '@/types/common'

export interface UpdateProfileInput {
  nombre: string
  correo: string
}

export interface ChangePasswordInput {
  contrasenaActual: string
  nuevaContrasena: string
}

export interface UpdateBusinessInput {
  nombreNegocio: string
  tipoNegocio: BusinessType
  rif?: string
  telefono?: string
  direccion?: string
}

export interface SettingsResult<T = void> {
  ok: boolean
  message: string
  data?: T
}

export interface SettingsRepository {
  updateOwnProfile(
    usuarioId: EntityId,
    empresaId: EntityId,
    input: UpdateProfileInput,
  ): Promise<SettingsResult>
  verifyOwnPassword(usuarioId: EntityId, contrasenaActual: string): Promise<SettingsResult>
  changeOwnPassword(usuarioId: EntityId, input: ChangePasswordInput): Promise<SettingsResult>
  updateBusinessProfile(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    input: UpdateBusinessInput,
  ): Promise<SettingsResult<LocalBusinessProfile>>
  regenerateRecoveryCode(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
  ): Promise<SettingsResult<{ recoveryCode: string }>>
}
