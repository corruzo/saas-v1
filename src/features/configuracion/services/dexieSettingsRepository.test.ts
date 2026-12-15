import { beforeEach, describe, expect, it } from 'vitest'
import { BrindoDatabase } from '@/db/brindoDb'
import { DexieAuthRepository } from '@/features/auth/services/dexieAuthRepository'
import { DexieSettingsRepository } from '@/features/configuracion/services/dexieSettingsRepository'
import { generateId, hashSecret } from '@/lib/crypto'

describe('DexieSettingsRepository', () => {
  let db: BrindoDatabase
  let authRepo: DexieAuthRepository
  let settingsRepo: DexieSettingsRepository
  let empresaId: string
  let ownerId: string
  let initialRecoveryCode: string

  beforeEach(async () => {
    localStorage.clear()
    db = new BrindoDatabase(`settings_test_${crypto.randomUUID()}`)
    authRepo = new DexieAuthRepository(db)
    settingsRepo = new DexieSettingsRepository(db)

    const onboard = await authRepo.completeOnboarding({
      nombreNegocio: 'Bodegón El Ávila',
      tipoNegocio: 'Bar y Bodegón',
      nombre: 'Carlos Méndez',
      correo: 'carlos@avila.com',
      contrasena: 'password123',
    })

    empresaId = onboard.data!.business.empresaId
    initialRecoveryCode = onboard.data!.recoveryCode
    const owner = await db.usuarios.where('empresaId').equals(empresaId).first()
    ownerId = owner!.id
  })

  it('updates own profile and changes own password with PBKDF2 verification', async () => {
    const profileRes = await settingsRepo.updateOwnProfile(ownerId, empresaId, {
      nombre: 'Carlos A. Méndez',
      correo: 'carlos.nuevo@avila.com',
    })
    expect(profileRes.ok).toBe(true)

    const wrongPwd = await settingsRepo.changeOwnPassword(ownerId, {
      contrasenaActual: 'equivocada',
      nuevaContrasena: 'nuevaClave999',
    })
    expect(wrongPwd.ok).toBe(false)

    const rightPwd = await settingsRepo.changeOwnPassword(ownerId, {
      contrasenaActual: 'password123',
      nuevaContrasena: 'nuevaClave999',
    })
    expect(rightPwd.ok).toBe(true)

    const login = await authRepo.login({
      correo: 'carlos.nuevo@avila.com',
      contrasena: 'nuevaClave999',
    })
    expect(login.ok).toBe(true)
  })

  it('allows only Propietario to update business info and regenerate recovery code', async () => {
    const cashierId = generateId()
    const cashierPwd = await hashSecret('cajero123')
    await db.usuarios.add({
      id: cashierId,
      empresaId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: ownerId,
      nombre: 'Pedro Cajero',
      correo: 'pedro@avila.com',
      passwordHash: cashierPwd.hash,
      passwordSalt: cashierPwd.salt,
      rol: 'Cajero',
      activo: true,
    })

    const deniedBusiness = await settingsRepo.updateBusinessProfile(empresaId, cashierId, {
      nombreNegocio: 'Hack',
      tipoNegocio: 'Bar',
    })
    expect(deniedBusiness.ok).toBe(false)

    const deniedRecovery = await settingsRepo.regenerateRecoveryCode(empresaId, cashierId)
    expect(deniedRecovery.ok).toBe(false)

    const allowedBusiness = await settingsRepo.updateBusinessProfile(empresaId, ownerId, {
      nombreNegocio: 'Bodegón & Barra El Ávila C.A.',
      tipoNegocio: 'Licorería',
      rif: 'j-40123456-7',
      telefono: '0414-1112233',
      direccion: 'Av. Francisco de Miranda, Caracas',
    })
    expect(allowedBusiness.ok).toBe(true)
    expect(allowedBusiness.data?.rif).toBe('J-40123456-7')
    expect(allowedBusiness.data?.direccion).toBe('Av. Francisco de Miranda, Caracas')

    const regen = await settingsRepo.regenerateRecoveryCode(empresaId, ownerId)
    expect(regen.ok).toBe(true)
    const newCode = regen.data!.recoveryCode
    expect(newCode).not.toBe(initialRecoveryCode)

    const oldRecover = await authRepo.resetPasswordWithRecoveryCode({
      correo: 'carlos@avila.com',
      recoveryCode: initialRecoveryCode,
      nuevaContrasena: 'otraClave123',
    })
    expect(oldRecover.ok).toBe(false)

    const newRecover = await authRepo.resetPasswordWithRecoveryCode({
      correo: 'carlos@avila.com',
      recoveryCode: newCode,
      nuevaContrasena: 'otraClave123',
    })
    expect(newRecover.ok).toBe(true)
  })
})
