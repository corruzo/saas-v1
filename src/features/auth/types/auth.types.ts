import type { UserRole } from '@/db/types'
import type { EntityId } from '@/types/common'

export type AuthView = 'onboarding' | 'login' | 'recover'

export type BusinessType = 'Bar' | 'Bodegón' | 'Licorería' | 'Bar y Bodegón'

export interface LocalBusinessProfile {
  empresaId: EntityId
  nombreNegocio: string
  tipoNegocio: BusinessType
  rif?: string
  telefono?: string
  direccion?: string
}

export interface OnboardingInput {
  nombreNegocio: string
  tipoNegocio: BusinessType
  rif?: string
  telefono?: string
  nombre: string
  correo: string
  contrasena: string
}

export interface OnboardingResult {
  business: LocalBusinessProfile
  recoveryCode: string
}

export interface LoginInput {
  correo: string
  contrasena: string
}

export interface RecoverPasswordInput {
  correo: string
  recoveryCode: string
  nuevaContrasena: string
}

export interface AuthSession {
  id: EntityId
  empresaId: EntityId
  usuarioId: EntityId
  nombreUsuario: string
  nombreNegocio: string
  tipoNegocio: BusinessType
  correo: string
  rol: UserRole
  expiresAt: string
}

export interface AuthInitialState {
  business: LocalBusinessProfile | null
  session: AuthSession | null
}

export interface AuthResult<T = void> {
  ok: boolean
  message: string
  data?: T
}

/**
 * Contrato de autenticación desacoplado de la UI.
 * Implementado en Fase 2 con Dexie (IndexedDB) + Web Crypto PBKDF2.
 */
export interface AuthRepository {
  getInitialState(): Promise<AuthInitialState>
  completeOnboarding(input: OnboardingInput): Promise<AuthResult<OnboardingResult>>
  login(input: LoginInput): Promise<AuthResult<AuthSession>>
  logout(sessionId: EntityId): Promise<void>
  resetPasswordWithRecoveryCode(input: RecoverPasswordInput): Promise<AuthResult>
}
