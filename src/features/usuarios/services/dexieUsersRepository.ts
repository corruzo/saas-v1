import { type BrindoDatabase, brindoDb } from '@/db/brindoDb'
import type { UserRole, UsuarioEntity } from '@/db/types'
import {
  canCreateUsers,
  canDeleteUsers,
  canEditUser,
  canManageUserPasswords,
  canToggleUserStatus,
  canViewUsersModule,
  getAssignableRoles,
} from '@/features/usuarios/services/permissions'
import type {
  CreateUserInput,
  ResetUserPasswordInput,
  UpdateUserInput,
  UserSummary,
  UsersRepository,
  UsersResult,
} from '@/features/usuarios/types/users.types'
import { generateId, hashSecret } from '@/lib/crypto'
import type { EntityId } from '@/types/common'

export class DexieUsersRepository implements UsersRepository {
  private readonly db: BrindoDatabase

  constructor(db: BrindoDatabase = brindoDb) {
    this.db = db
  }

  private async hasLinkedRecords(
    empresaId: EntityId,
    targetUsuarioId: EntityId,
  ): Promise<boolean> {
    const [
      empresa,
      otherCreatedUsers,
      createdContacts,
      createdProducts,
      createdMovements,
      createdOrders,
      createdDispatches,
    ] = await Promise.all([
      this.db.empresas.get(empresaId),
      this.db.usuarios
        .where('empresaId')
        .equals(empresaId)
        .filter((u) => u.id !== targetUsuarioId && u.createdBy === targetUsuarioId)
        .count(),
      this.db.contactos
        .where('empresaId')
        .equals(empresaId)
        .filter((c) => c.createdBy === targetUsuarioId)
        .count(),
      this.db.productos
        .where('empresaId')
        .equals(empresaId)
        .filter((p) => p.createdBy === targetUsuarioId)
        .count(),
      this.db.movimientos_stock
        .where('empresaId')
        .equals(empresaId)
        .filter((m) => m.createdBy === targetUsuarioId)
        .count(),
      this.db.ordenes
        .where('empresaId')
        .equals(empresaId)
        .filter((o) => o.createdBy === targetUsuarioId)
        .count(),
      this.db.despachos
        .where('empresaId')
        .equals(empresaId)
        .filter((d) => d.createdBy === targetUsuarioId)
        .count(),
    ])

    if (empresa && empresa.createdBy === targetUsuarioId) {
      return true
    }

    return (
      otherCreatedUsers > 0 ||
      createdContacts > 0 ||
      createdProducts > 0 ||
      createdMovements > 0 ||
      createdOrders > 0 ||
      createdDispatches > 0
    )
  }

  private toSummary(user: UsuarioEntity, canDelete: boolean): UserSummary {
    return {
      id: user.id,
      empresaId: user.empresaId,
      nombre: user.nombre,
      correo: user.correo,
      rol: user.rol,
      activo: user.activo,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      createdBy: user.createdBy,
      canDelete,
    }
  }

  async listByEmpresa(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
  ): Promise<UsersResult<UserSummary[]>> {
    const actor = await this.db.usuarios.get(actorUsuarioId)
    if (!actor || actor.empresaId !== empresaId || !canViewUsersModule(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para ver los usuarios.' }
    }

    const users = await this.db.usuarios.where('empresaId').equals(empresaId).toArray()
    const summaries = await Promise.all(
      users.map(async (u) => {
        const linked = u.id === actorUsuarioId || (await this.hasLinkedRecords(empresaId, u.id))
        return this.toSummary(u, !linked)
      }),
    )

    summaries.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    return { ok: true, message: 'Usuarios cargados.', data: summaries }
  }

  async createUser(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    input: CreateUserInput,
  ): Promise<UsersResult<UserSummary>> {
    const actor = await this.db.usuarios.get(actorUsuarioId)
    if (!actor || actor.empresaId !== empresaId || !canCreateUsers(actor.rol)) {
      return { ok: false, message: 'No tienes permiso para crear usuarios.' }
    }

    const assignable = getAssignableRoles(actor.rol)
    if (!assignable.includes(input.rol)) {
      return { ok: false, message: 'No puedes asignar el rol seleccionado.' }
    }

    const normalizedEmail = input.correo.trim().toLowerCase()
    const existing = await this.db.usuarios
      .where('[empresaId+correo]')
      .equals([empresaId, normalizedEmail])
      .first()

    if (existing) {
      return { ok: false, message: 'Ya existe un usuario con ese correo en este local.' }
    }

    const now = new Date().toISOString()
    const passwordRecord = await hashSecret(input.clave)
    const newUser: UsuarioEntity = {
      id: generateId(),
      empresaId,
      createdAt: now,
      updatedAt: now,
      createdBy: actorUsuarioId,
      nombre: input.nombre.trim(),
      correo: normalizedEmail,
      passwordHash: passwordRecord.hash,
      passwordSalt: passwordRecord.salt,
      rol: input.rol,
      activo: true,
    }

    await this.db.usuarios.add(newUser)

    return {
      ok: true,
      message: `Usuario "${newUser.nombre}" creado correctamente.`,
      data: this.toSummary(newUser, true),
    }
  }

  async updateUser(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    targetUsuarioId: EntityId,
    input: UpdateUserInput,
  ): Promise<UsersResult<UserSummary>> {
    const [actor, target] = await Promise.all([
      this.db.usuarios.get(actorUsuarioId),
      this.db.usuarios.get(targetUsuarioId),
    ])

    if (!actor || actor.empresaId !== empresaId || !target || target.empresaId !== empresaId) {
      return { ok: false, message: 'Usuario no encontrado.' }
    }

    if (!canEditUser(actor.rol, target.rol)) {
      return { ok: false, message: 'No tienes permiso para editar este usuario.' }
    }

    const assignable = getAssignableRoles(actor.rol)
    if (!assignable.includes(input.rol)) {
      return { ok: false, message: 'No puedes asignar el rol seleccionado.' }
    }

    const normalizedEmail = input.correo.trim().toLowerCase()
    const duplicate = await this.db.usuarios
      .where('[empresaId+correo]')
      .equals([empresaId, normalizedEmail])
      .first()

    if (duplicate && duplicate.id !== targetUsuarioId) {
      return { ok: false, message: 'Ya existe otro usuario con ese correo.' }
    }

    const updatedAt = new Date().toISOString()
    await this.db.usuarios.update(targetUsuarioId, {
      nombre: input.nombre.trim(),
      correo: normalizedEmail,
      rol: input.rol as UserRole,
      updatedAt,
    })

    const updated = await this.db.usuarios.get(targetUsuarioId)
    const linked =
      targetUsuarioId === actorUsuarioId ||
      (await this.hasLinkedRecords(empresaId, targetUsuarioId))

    return {
      ok: true,
      message: 'Usuario actualizado correctamente.',
      data: this.toSummary(updated!, !linked),
    }
  }

  async toggleUserActive(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    targetUsuarioId: EntityId,
    activo: boolean,
  ): Promise<UsersResult> {
    const [actor, target] = await Promise.all([
      this.db.usuarios.get(actorUsuarioId),
      this.db.usuarios.get(targetUsuarioId),
    ])

    if (!actor || actor.empresaId !== empresaId || !target || target.empresaId !== empresaId) {
      return { ok: false, message: 'Usuario no encontrado.' }
    }

    if (!canToggleUserStatus(actor.rol, actorUsuarioId, targetUsuarioId, target.rol)) {
      return { ok: false, message: 'No puedes cambiar el estado de este usuario.' }
    }

    await this.db.transaction('rw', this.db.usuarios, this.db.sesiones, async () => {
      await this.db.usuarios.update(targetUsuarioId, {
        activo,
        updatedAt: new Date().toISOString(),
      })

      if (!activo) {
        await this.db.sesiones.where('usuarioId').equals(targetUsuarioId).delete()
      }
    })

    return {
      ok: true,
      message: activo
        ? `Acceso habilitado para "${target.nombre}".`
        : `Acceso inhabilitado para "${target.nombre}".`,
    }
  }

  async deleteUser(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    targetUsuarioId: EntityId,
  ): Promise<UsersResult> {
    const [actor, target] = await Promise.all([
      this.db.usuarios.get(actorUsuarioId),
      this.db.usuarios.get(targetUsuarioId),
    ])

    if (!actor || actor.empresaId !== empresaId || !target || target.empresaId !== empresaId) {
      return { ok: false, message: 'Usuario no encontrado.' }
    }

    if (!canDeleteUsers(actor.rol) || !canEditUser(actor.rol, target.rol)) {
      return { ok: false, message: 'No tienes permiso para eliminar este usuario.' }
    }

    if (actorUsuarioId === targetUsuarioId) {
      return { ok: false, message: 'No puedes eliminar tu propia cuenta.' }
    }

    const linked = await this.hasLinkedRecords(empresaId, targetUsuarioId)
    if (linked) {
      return {
        ok: false,
        message:
          'No se puede eliminar porque tiene datos vinculados en la base de datos. Puedes inhabilitar su acceso.',
      }
    }

    await this.db.transaction('rw', this.db.usuarios, this.db.sesiones, async () => {
      await this.db.sesiones.where('usuarioId').equals(targetUsuarioId).delete()
      await this.db.usuarios.delete(targetUsuarioId)
    })

    return { ok: true, message: `Usuario "${target.nombre}" eliminado por completo.` }
  }

  async resetUserPassword(
    empresaId: EntityId,
    actorUsuarioId: EntityId,
    targetUsuarioId: EntityId,
    input: ResetUserPasswordInput,
  ): Promise<UsersResult> {
    const [actor, target] = await Promise.all([
      this.db.usuarios.get(actorUsuarioId),
      this.db.usuarios.get(targetUsuarioId),
    ])

    if (!actor || actor.empresaId !== empresaId || !target || target.empresaId !== empresaId) {
      return { ok: false, message: 'Usuario no encontrado.' }
    }

    if (!canManageUserPasswords(actor.rol)) {
      return {
        ok: false,
        message: 'Solo el Propietario puede gestionar las claves de otros usuarios.',
      }
    }

    const record = await hashSecret(input.nuevaClave)
    await this.db.usuarios.update(targetUsuarioId, {
      passwordHash: record.hash,
      passwordSalt: record.salt,
      updatedAt: new Date().toISOString(),
    })

    return {
      ok: true,
      message: `Clave actualizada para "${target.nombre}".`,
    }
  }
}

export const dexieUsersRepository = new DexieUsersRepository()
