import type { EntityId } from '@/types/common'

export type AuthView = 'onboarding' | 'login' | 'recover'

export type BusinessType = 'Bar' | 'Bodegón' | 'Licorería' | 'Bar y Bodegón'

export interface LocalBusinessProfile {
  nombreNegocio: string
  tipoNegocio: BusinessType
  rif?: string
  telefono?: string
}

export interface OnboardingInput extends LocalBusinessProfile {
  nombre: string
  correo: string
  contrasena: string
}

export interface LoginInput {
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
  completeOnboarding(input: OnboardingInput): Promise<AuthResult<LocalBusinessProfile>>
  login(input: LoginInput): Promise<AuthResult<AuthSession>>
  requestPasswordRecovery(input: RecoverPasswordInput): Promise<AuthResult>
}
