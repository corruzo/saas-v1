import { type BrindoDatabase, brindoDb } from '@/db/brindoDb'
import type { LocalBusinessProfile } from '@/features/auth/types/auth.types'
import type {
  ChangePasswordInput,
  SettingsRepository,
  SettingsResult,
  UpdateBusinessInput,
  UpdateProfileInput,
} from '@/features/configuracion/types/settings.types'
import { generateRecoveryCode, hashSecret, verifySecret } from '@/lib/crypto'
import type { EntityId } from '@/types/common'

export class DexieSettingsRepository implements SettingsRepository {
  private readonly db: BrindoDatabase

  constructor(db: BrindoDatabase = brindoDb) {
    this.db = db
  }

  async updateOwnProfile(
    usuarioId: EntityId,
    empresaId: EntityId,
    input: UpdateProfileInput,
  ): Promise<SettingsResult> {
    const usuario = await this.db.usuarios.get(usuarioId)
    if (!usuario || usuario.empresaId !== empresaId) {
      return { ok: false, message: 'No se encontró el usuario en este comercio.' }
    }

    const normalizedEmail = input.correo.trim().toLowerCase()
    const existingWithEmail = await this.db.usuarios
      .where('[empresaId+correo]')
      .equals([empresaId, normalizedEmail])
      .first()

    if (existingWithEmail && existingWithEmail.id !== usuarioId) {
      return {
        ok: false,
        message: 'Ya existe otro usuario registrado con ese correo en este local.',
      }
    }

    await this.db.usuarios.update(usuarioId, {
      nombre: input.nombre.trim(),
      correo: normalizedEmail,
      updatedAt: new Date().toISOString(),
    })

    return { ok: true, message: 'Perfil actualizado correctamente.' }
  }

  async verifyOwnPassword(
    usuarioId: EntityId,
    contrasenaActual: string,
  ): Promise<SettingsResult> {
    const usuario = await this.db.usuarios.get(usuarioId)
    if (!usuario) {
      return { ok: false, message: 'Usuario no encontrado.' }
    }

    const validCurrent = await verifySecret(
      contrasenaActual,
      usuario.passwordHash,
      usuario.passwordSalt,
    )

    if (!validCurrent) {
      return { ok: false, message: 'La contraseña actual es incorrecta.' }
    }

    return { ok: true, message: 'Contraseña verificada.' }
  }

  async changeOwnPassword(
    usuarioId: EntityId,
    input: ChangePasswordInput,
  ): Promise<SettingsResult> {
    const usuario = await this.db.usuarios.get(usuarioId)
    if (!usuario) {
      return { ok: false, message: 'Usuario no encontrado.' }
    }

    const validCurrent = await verifySecret(
      input.contrasenaActual,
      usuario.passwordHash,
      usuario.passwordSalt,
    )

    if (!validCurrent) {
      return { ok: false, message: 'La contraseña actual es incorrecta.' }
    }

    const nextHash = await hashSecret(input.nuevaContrasena)
    await this.db.usuarios.update(usuarioId, {
      passwordHash: nextHash.hash,
      passwordSalt: nextHash.salt,
      updatedAt: new Date().toISOString(),
    })

    return { ok: true, message: 'Contraseña actualizada correctamente.' }
  }

  async updateBusinessProfile(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    input: UpdateBusinessInput,
  ): Promise<SettingsResult<LocalBusinessProfile>> {
    const [actor, empresa] = await Promise.all([
      this.db.usuarios.get(actorUsuarioId),
      this.db.empresas.get(empresaId),
    ])

    if (!empresa) {
      return { ok: false, message: 'No se encontró la información del comercio.' }
    }

    if (!actor || actor.empresaId !== empresaId || actor.rol !== 'Propietario') {
      return {
        ok: false,
        message: 'Solo el Propietario puede modificar la información del comercio.',
      }
    }

    const normalizedRif = input.rif?.trim() ? input.rif.trim().toUpperCase() : undefined
    const normalizedPhone = input.telefono?.trim() ? input.telefono.trim() : undefined
    const normalizedAddress = input.direccion?.trim() ? input.direccion.trim() : undefined

    await this.db.empresas.update(empresaId, {
      nombre: input.nombreNegocio.trim(),
      tipoNegocio: input.tipoNegocio,
      rif: normalizedRif,
      telefono: normalizedPhone,
      direccion: normalizedAddress,
      updatedAt: new Date().toISOString(),
    })

    return {
      ok: true,
      message: 'Información del comercio actualizada.',
      data: {
        empresaId,
        nombreNegocio: input.nombreNegocio.trim(),
        tipoNegocio: input.tipoNegocio,
        rif: normalizedRif,
        telefono: normalizedPhone,
        direccion: normalizedAddress,
      },
    }
  }

  async regenerateRecoveryCode(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
  ): Promise<SettingsResult<{ recoveryCode: string }>> {
    const [actor, empresa] = await Promise.all([
      this.db.usuarios.get(actorUsuarioId),
      this.db.empresas.get(empresaId),
    ])

    if (!empresa) {
      return { ok: false, message: 'Comercio no encontrado.' }
    }

    if (!actor || actor.empresaId !== empresaId || actor.rol !== 'Propietario') {
      return {
        ok: false,
        message: 'Solo el Propietario puede generar un nuevo código de recuperación.',
      }
    }

    const recoveryCode = generateRecoveryCode()
    const record = await hashSecret(recoveryCode)

    await this.db.empresas.update(empresaId, {
      recoveryCodeHash: record.hash,
      recoveryCodeSalt: record.salt,
      updatedAt: new Date().toISOString(),
    })

    return {
      ok: true,
      message: 'Nuevo código de recuperación generado. El anterior quedó invalidado.',
      data: { recoveryCode },
    }
  }
}

export const dexieSettingsRepository = new DexieSettingsRepository()
