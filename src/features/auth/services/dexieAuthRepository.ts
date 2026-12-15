import { type BrindoDatabase, brindoDb } from '@/db/brindoDb'
import type { EmpresaEntity, SesionEntity, UsuarioEntity } from '@/db/types'
import type {
  AuthInitialState,
  AuthRepository,
  AuthResult,
  AuthSession,
  LocalBusinessProfile,
  LoginInput,
  OnboardingInput,
  OnboardingResult,
  RecoverPasswordInput,
} from '@/features/auth/types/auth.types'
import { generateId, generateRecoveryCode, hashSecret, verifySecret } from '@/lib/crypto'
import type { EntityId } from '@/types/common'

const ACTIVE_SESSION_STORAGE_KEY = 'brindo_active_session_id'
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000

function toBusinessProfile(empresa: EmpresaEntity): LocalBusinessProfile {
  return {
    empresaId: empresa.id,
    nombreNegocio: empresa.nombre,
    tipoNegocio: empresa.tipoNegocio,
    rif: empresa.rif,
    telefono: empresa.telefono,
    direccion: empresa.direccion,
  }
}

function getStoredSessionId(): string | null {
  try {
    return globalThis.localStorage?.getItem(ACTIVE_SESSION_STORAGE_KEY) ?? null
  } catch {
    return null
  }
}

function setStoredSessionId(sessionId: string | null): void {
  try {
    if (sessionId) {
      globalThis.localStorage?.setItem(ACTIVE_SESSION_STORAGE_KEY, sessionId)
    } else {
      globalThis.localStorage?.removeItem(ACTIVE_SESSION_STORAGE_KEY)
    }
  } catch {
    // Ignorar en entornos sin localStorage disponible
  }
}

export class DexieAuthRepository implements AuthRepository {
  private readonly db: BrindoDatabase

  constructor(db: BrindoDatabase = brindoDb) {
    this.db = db
  }

  async getInitialState(): Promise<AuthInitialState> {
    const empresa = await this.db.empresas.toCollection().first()
    if (!empresa) {
      setStoredSessionId(null)
      return { business: null, session: null }
    }

    const business = toBusinessProfile(empresa)
    const storedSessionId = getStoredSessionId()
    const sesion = storedSessionId
      ? await this.db.sesiones.get(storedSessionId)
      : await this.db.sesiones.where('empresaId').equals(empresa.id).first()

    if (!sesion) {
      return { business, session: null }
    }

    const isExpired = new Date(sesion.expiresAt).getTime() <= Date.now()
    const usuario = await this.db.usuarios.get(sesion.usuarioId)

    if (isExpired || !usuario || !usuario.activo) {
      await this.db.sesiones.delete(sesion.id)
      setStoredSessionId(null)
      return { business, session: null }
    }

    setStoredSessionId(sesion.id)

    return {
      business,
      session: {
        id: sesion.id,
        empresaId: empresa.id,
        usuarioId: usuario.id,
        nombreUsuario: usuario.nombre,
        nombreNegocio: empresa.nombre,
        tipoNegocio: empresa.tipoNegocio,
        correo: usuario.correo,
        rol: usuario.rol,
        expiresAt: sesion.expiresAt,
      },
    }
  }

  async completeOnboarding(input: OnboardingInput): Promise<AuthResult<OnboardingResult>> {
    const existing = await this.db.empresas.count()
    if (existing > 0) {
      return {
        ok: false,
        message: 'Este equipo ya tiene un local configurado.',
      }
    }

    const now = new Date().toISOString()
    const empresaId = generateId()
    const usuarioId = generateId()
    const normalizedEmail = input.correo.trim().toLowerCase()
    const normalizedRif = input.rif?.trim() ? input.rif.trim().toUpperCase() : undefined
    const normalizedPhone = input.telefono?.trim() ? input.telefono.trim() : undefined

    const recoveryCode = generateRecoveryCode()
    const [passwordRecord, recoveryRecord] = await Promise.all([
      hashSecret(input.contrasena),
      hashSecret(recoveryCode),
    ])

    const empresa: EmpresaEntity = {
      id: empresaId,
      empresaId,
      createdAt: now,
      updatedAt: now,
      createdBy: usuarioId,
      nombre: input.nombreNegocio.trim(),
      tipoNegocio: input.tipoNegocio,
      rif: normalizedRif,
      telefono: normalizedPhone,
      recoveryCodeHash: recoveryRecord.hash,
      recoveryCodeSalt: recoveryRecord.salt,
    }

    const propietario: UsuarioEntity = {
      id: usuarioId,
      empresaId,
      createdAt: now,
      updatedAt: now,
      createdBy: usuarioId,
      nombre: input.nombre.trim(),
      correo: normalizedEmail,
      passwordHash: passwordRecord.hash,
      passwordSalt: passwordRecord.salt,
      rol: 'Propietario',
      activo: true,
    }

    await this.db.transaction('rw', this.db.empresas, this.db.usuarios, async () => {
      await this.db.empresas.add(empresa)
      await this.db.usuarios.add(propietario)
    })

    return {
      ok: true,
      message: 'Local y cuenta de Propietario creados correctamente.',
      data: {
        business: toBusinessProfile(empresa),
        recoveryCode,
      },
    }
  }

  async login(input: LoginInput): Promise<AuthResult<AuthSession>> {
    const empresa = await this.db.empresas.toCollection().first()
    if (!empresa) {
      return {
        ok: false,
        message: 'No hay ningún local configurado en este equipo.',
      }
    }

    const normalizedEmail = input.correo.trim().toLowerCase()
    const usuario = await this.db.usuarios
      .where('[empresaId+correo]')
      .equals([empresa.id, normalizedEmail])
      .first()

    if (!usuario) {
      return {
        ok: false,
        message: 'El correo o la contraseña no coinciden',
      }
    }

    if (!usuario.activo) {
      return {
        ok: false,
        message: 'Este usuario está desactivado. Contacta al Propietario o Administrador.',
      }
    }

    const isPasswordValid = await verifySecret(
      input.contrasena,
      usuario.passwordHash,
      usuario.passwordSalt,
    )

    if (!isPasswordValid) {
      return {
        ok: false,
        message: 'El correo o la contraseña no coinciden',
      }
    }

    const now = new Date()
    const expiresAt = new Date(now.getTime() + SESSION_DURATION_MS).toISOString()
    const sesion: SesionEntity = {
      id: generateId(),
      empresaId: empresa.id,
      usuarioId: usuario.id,
      expiresAt,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      createdBy: usuario.id,
    }

    await this.db.transaction('rw', this.db.sesiones, async () => {
      await this.db.sesiones.clear()
      await this.db.sesiones.add(sesion)
    })

    setStoredSessionId(sesion.id)

    return {
      ok: true,
      message: 'Sesión iniciada correctamente.',
      data: {
        id: sesion.id,
        empresaId: empresa.id,
        usuarioId: usuario.id,
        nombreUsuario: usuario.nombre,
        nombreNegocio: empresa.nombre,
        tipoNegocio: empresa.tipoNegocio,
        correo: usuario.correo,
        rol: usuario.rol,
        expiresAt,
      },
    }
  }

  async logout(sessionId: EntityId): Promise<void> {
    await this.db.sesiones.delete(sessionId)
    setStoredSessionId(null)
  }

  async resetPasswordWithRecoveryCode(input: RecoverPasswordInput): Promise<AuthResult> {
    const empresa = await this.db.empresas.toCollection().first()
    if (!empresa) {
      return {
        ok: false,
        message: 'No hay ningún local configurado en este equipo.',
      }
    }

    const normalizedEmail = input.correo.trim().toLowerCase()
    const normalizedCode = input.recoveryCode.trim().toUpperCase()

    const [usuario, isCodeValid] = await Promise.all([
      this.db.usuarios.where('[empresaId+correo]').equals([empresa.id, normalizedEmail]).first(),
      verifySecret(normalizedCode, empresa.recoveryCodeHash, empresa.recoveryCodeSalt),
    ])

    if (!usuario || !isCodeValid) {
      return {
        ok: false,
        message: 'El correo o el código de recuperación no son válidos.',
      }
    }

    const newPasswordRecord = await hashSecret(input.nuevaContrasena)
    await this.db.usuarios.update(usuario.id, {
      passwordHash: newPasswordRecord.hash,
      passwordSalt: newPasswordRecord.salt,
      updatedAt: new Date().toISOString(),
    })

    return {
      ok: true,
      message: 'Contraseña actualizada. Ya puedes iniciar sesión con tu nueva clave.',
    }
  }
}

export const dexieAuthRepository = new DexieAuthRepository()
