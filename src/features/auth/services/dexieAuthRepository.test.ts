import { beforeEach, describe, expect, it } from 'vitest'
import { BrindoDatabase } from '@/db/brindoDb'
import { DexieAuthRepository } from '@/features/auth/services/dexieAuthRepository'

describe('DexieAuthRepository', () => {
  let db: BrindoDatabase
  let repo: DexieAuthRepository

  beforeEach(async () => {
    localStorage.clear()
    db = new BrindoDatabase(`test_db_${crypto.randomUUID()}`)
    repo = new DexieAuthRepository(db)
  })

  it('starts empty when no business is configured', async () => {
    const state = await repo.getInitialState()
    expect(state.business).toBeNull()
    expect(state.session).toBeNull()
  })

  it('creates business, owner with PBKDF2 hash, and recovery code on onboarding', async () => {
    const result = await repo.completeOnboarding({
      nombreNegocio: 'Bodegón El Ávila',
      tipoNegocio: 'Bar y Bodegón',
      rif: 'j-12345678-9',
      nombre: 'Carlos Méndez',
      correo: 'Carlos@ElAvila.com',
      contrasena: 'password123',
    })

    expect(result.ok).toBe(true)
    expect(result.data?.business.rif).toBe('J-12345678-9')
    expect(result.data?.recoveryCode).toMatch(/^BRINDO-/)

    const userInDb = await db.usuarios.toCollection().first()
    expect(userInDb?.correo).toBe('carlos@elavila.com')
    expect(userInDb?.rol).toBe('Propietario')
    expect(userInDb?.passwordHash).not.toBe('password123')
  })

  it('authenticates valid user, persists session, and logs out', async () => {
    await repo.completeOnboarding({
      nombreNegocio: 'Licorería Central',
      tipoNegocio: 'Licorería',
      nombre: 'Ana',
      correo: 'ana@central.com',
      contrasena: 'clave-super-segura',
    })

    const badLogin = await repo.login({
      correo: 'ana@central.com',
      contrasena: 'clave-erronea',
    })
    expect(badLogin.ok).toBe(false)
    expect(badLogin.message).toBe('El correo o la contraseña no coinciden')

    const goodLogin = await repo.login({
      correo: 'ana@central.com',
      contrasena: 'clave-super-segura',
    })
    expect(goodLogin.ok).toBe(true)
    expect(goodLogin.data?.rol).toBe('Propietario')

    const restored = await repo.getInitialState()
    expect(restored.session?.correo).toBe('ana@central.com')

    await repo.logout(goodLogin.data!.id)
    const afterLogout = await repo.getInitialState()
    expect(afterLogout.session).toBeNull()
    expect(afterLogout.business?.nombreNegocio).toBe('Licorería Central')
  })

  it('resets password only when recovery code matches', async () => {
    const onboarding = await repo.completeOnboarding({
      nombreNegocio: 'Bar Caracas',
      tipoNegocio: 'Bar',
      nombre: 'Luis',
      correo: 'luis@bar.com',
      contrasena: 'password-inicial',
    })
    const recoveryCode = onboarding.data!.recoveryCode

    const invalidRecover = await repo.resetPasswordWithRecoveryCode({
      correo: 'luis@bar.com',
      recoveryCode: 'BRINDO-0000-0000-0000',
      nuevaContrasena: 'nueva-password-1',
    })
    expect(invalidRecover.ok).toBe(false)

    const validRecover = await repo.resetPasswordWithRecoveryCode({
      correo: 'luis@bar.com',
      recoveryCode,
      nuevaContrasena: 'nueva-password-1',
    })
    expect(validRecover.ok).toBe(true)

    const loginWithNew = await repo.login({
      correo: 'luis@bar.com',
      contrasena: 'nueva-password-1',
    })
    expect(loginWithNew.ok).toBe(true)
  })
})
