import type { EntityId } from '@/types/common'

export type AuthView = 'login' | 'register' | 'recover'

export interface LoginInput {
  correo: string
  contrasena: string
}

export interface RegisterBusinessInput {
  nombreNegocio: string
  rif?: string
  nombre: string
  correo: string
  contrasena: string
}

export interface RecoverPasswordInput {
  correo: string
}

export interface AuthSession {
  id: EntityId
  empresaId: EntityId
  usuarioId: EntityId
  nombreUsuario: string
  nombreNegocio: string
  correo: string
}

export interface AuthResult<T = void> {
  ok: boolean
  message: string
  data?: T
}

/**
 * Contrato de autenticación desacoplado de la UI.
 * En Fase 1 se implementa con datos simulados; en Fase 2 se reemplaza por Dexie + PBKDF2.
 */
export interface AuthRepository {
  login(input: LoginInput): Promise<AuthResult<AuthSession>>
  registerBusiness(input: RegisterBusinessInput): Promise<AuthResult<AuthSession>>
  requestPasswordRecovery(input: RecoverPasswordInput): Promise<AuthResult>
}
