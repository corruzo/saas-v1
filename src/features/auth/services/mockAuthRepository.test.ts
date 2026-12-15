import { describe, expect, it } from 'vitest'
import { MockAuthRepository } from '@/features/auth/services/mockAuthRepository'

describe('MockAuthRepository', () => {
  const repo = new MockAuthRepository(0)

  it('simulates completing initial local onboarding', async () => {
    const result = await repo.completeOnboarding({
      nombreNegocio: 'Licorería Central',
      tipoNegocio: 'Licorería',
      rif: 'J-12345678-9',
      nombre: 'Ana',
      correo: 'ana@central.com',
      contrasena: 'password123',
    })
    expect(result.ok).toBe(true)
    expect(result.data?.nombreNegocio).toBe('Licorería Central')
  })

  it('returns error message when password is "error"', async () => {
    const result = await repo.login({
      correo: 'carlos@tubodegon.com',
      contrasena: 'error',
    })

    expect(result.ok).toBe(false)
    expect(result.message).toBe('El correo o la contraseña no coinciden')
  })

  it('returns success session for valid simulated login and recovery', async () => {
    const login = await repo.login({
      correo: 'carlos@tubodegon.com',
      contrasena: 'clave-valida',
    })
    expect(login.ok).toBe(true)
    expect(login.data?.correo).toBe('carlos@tubodegon.com')

    const rec = await repo.requestPasswordRecovery({ correo: 'carlos@tubodegon.com' })
    expect(rec.ok).toBe(true)
  })
})
