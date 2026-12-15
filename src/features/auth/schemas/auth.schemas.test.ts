import { describe, expect, it } from 'vitest'
import {
  loginSchema,
  onboardingBusinessSchema,
  onboardingOwnerSchema,
  recoverPasswordSchema,
} from '@/features/auth/schemas/auth.schemas'

describe('auth schemas', () => {
  it('validates onboarding business step with optional RIF J-12345678-9', () => {
    const valid = onboardingBusinessSchema.safeParse({
      nombreNegocio: 'Bodegón El Ávila',
      tipoNegocio: 'Bar y Bodegón',
      rif: 'J-12345678-9',
      telefono: '0414-1234567',
    })
    expect(valid.success).toBe(true)

    const invalidRif = onboardingBusinessSchema.safeParse({
      nombreNegocio: 'Bodegón El Ávila',
      tipoNegocio: 'Bar',
      rif: '12345',
    })
    expect(invalidRif.success).toBe(false)
  })

  it('validates onboarding owner account step', () => {
    const valid = onboardingOwnerSchema.safeParse({
      nombre: 'Carlos Méndez',
      correo: 'carlos@tubodegon.com',
      contrasena: 'password123',
    })
    expect(valid.success).toBe(true)

    const shortPassword = onboardingOwnerSchema.safeParse({
      nombre: 'Carlos Méndez',
      correo: 'carlos@tubodegon.com',
      contrasena: '123',
    })
    expect(shortPassword.success).toBe(false)
  })

  it('validates login and local recovery with matching passwords', () => {
    const invalidLogin = loginSchema.safeParse({ correo: 'invalido', contrasena: '' })
    expect(invalidLogin.success).toBe(false)

    const validRecover = recoverPasswordSchema.safeParse({
      correo: 'carlos@tubodegon.com',
      recoveryCode: 'BRINDO-ABCD-1234-EFGH',
      nuevaContrasena: 'nuevaClave123',
      confirmarContrasena: 'nuevaClave123',
    })
    expect(validRecover.success).toBe(true)

    const mismatchedRecover = recoverPasswordSchema.safeParse({
      correo: 'carlos@tubodegon.com',
      recoveryCode: 'BRINDO-ABCD-1234-EFGH',
      nuevaContrasena: 'nuevaClave123',
      confirmarContrasena: 'otraClave456',
    })
    expect(mismatchedRecover.success).toBe(false)
  })
})
