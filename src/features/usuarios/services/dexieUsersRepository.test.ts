import { beforeEach, describe, expect, it } from 'vitest'
import { BrindoDatabase } from '@/db/brindoDb'
import { DexieAuthRepository } from '@/features/auth/services/dexieAuthRepository'
import { DexieUsersRepository } from '@/features/usuarios/services/dexieUsersRepository'

describe('DexieUsersRepository', () => {
  let db: BrindoDatabase
  let authRepo: DexieAuthRepository
  let usersRepo: DexieUsersRepository
  let empresaId: string
  let ownerId: string

  beforeEach(async () => {
    localStorage.clear()
    db = new BrindoDatabase(`users_test_${crypto.randomUUID()}`)
    authRepo = new DexieAuthRepository(db)
    usersRepo = new DexieUsersRepository(db)

    const onboard = await authRepo.completeOnboarding({
      nombreNegocio: 'Bodegón El Ávila',
      tipoNegocio: 'Bar y Bodegón',
      nombre: 'Carlos Méndez',
      correo: 'carlos@avila.com',
      contrasena: 'password123',
    })

    empresaId = onboard.data!.business.empresaId
    const owner = await db.usuarios.where('empresaId').equals(empresaId).first()
    ownerId = owner!.id
  })

  it('creates, edits, disables, and deletes a user without linked records', async () => {
    const created = await usersRepo.createUser(empresaId, ownerId, {
      nombre: 'María Pérez',
      correo: 'maria@avila.com',
      clave: 'clave-cajero-1',
      rol: 'Cajero',
    })
    expect(created.ok).toBe(true)
    const mariaId = created.data!.id

    const updated = await usersRepo.updateUser(empresaId, ownerId, mariaId, {
      nombre: 'María J. Pérez',
      correo: 'maria@avila.com',
      rol: 'Barman',
    })
    expect(updated.ok).toBe(true)
    expect(updated.data?.rol).toBe('Barman')

    const disabled = await usersRepo.toggleUserActive(empresaId, ownerId, mariaId, false)
    expect(disabled.ok).toBe(true)

    const blockedLogin = await authRepo.login({
      correo: 'maria@avila.com',
      contrasena: 'clave-cajero-1',
    })
    expect(blockedLogin.ok).toBe(false)

    const deleted = await usersRepo.deleteUser(empresaId, ownerId, mariaId)
    expect(deleted.ok).toBe(true)

    const list = await usersRepo.listByEmpresa(empresaId, ownerId)
    expect(list.data).toHaveLength(1)
  })

  it('blocks deleting a user with linked records and restricts password management to Propietario', async () => {
    const adminRes = await usersRepo.createUser(empresaId, ownerId, {
      nombre: 'Ana Admin',
      correo: 'ana@avila.com',
      clave: 'admin-password-1',
      rol: 'Administrador',
    })
    const adminId = adminRes.data!.id

    const cashierRes = await usersRepo.createUser(empresaId, adminId, {
      nombre: 'Luis Cajero',
      correo: 'luis@avila.com',
      clave: 'cajero-password-1',
      rol: 'Cajero',
    })
    const cashierId = cashierRes.data!.id

    // Admin created Luis, so Admin has linked data -> cannot be deleted
    const deleteAdmin = await usersRepo.deleteUser(empresaId, ownerId, adminId)
    expect(deleteAdmin.ok).toBe(false)

    // Admin CANNOT reset cashier's password
    const adminReset = await usersRepo.resetUserPassword(empresaId, adminId, cashierId, {
      nuevaClave: 'hack-password-1',
    })
    expect(adminReset.ok).toBe(false)

    // Propietario CAN reset cashier's password
    const ownerReset = await usersRepo.resetUserPassword(empresaId, ownerId, cashierId, {
      nuevaClave: 'nueva-clave-cajero',
    })
    expect(ownerReset.ok).toBe(true)

    const loginWithNew = await authRepo.login({
      correo: 'luis@avila.com',
      contrasena: 'nueva-clave-cajero',
    })
    expect(loginWithNew.ok).toBe(true)
  })
})
