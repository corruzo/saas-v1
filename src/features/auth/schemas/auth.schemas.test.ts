import { describe, expect, it } from 'vitest'
import {
  loginSchema,
  recoverPasswordSchema,
  registerBusinessSchema,
} from '@/features/auth/schemas/auth.schemas'

describe('auth schemas', () => {
  it('validates login credentials in Spanish', () => {
    const invalid = loginSchema.safeParse({ correo: 'invalido', contrasena: '' })
    expect(invalid.success).toBe(false)
    if (!invalid.success) {
      const messages = invalid.error.issues.map((i) => i.message)
      expect(messages).toContain('Ingresa un correo electrónico válido.')
      expect(messages).toContain('Ingresa tu contraseña.')
    }

    const valid = loginSchema.safeParse({
      correo: 'carlos@tubodegon.com',
      contrasena: 'mi-clave-segura',
    })
    expect(valid.success).toBe(true)
  })

  it('validates optional RIF format J-12345678-9 on business registration', () => {
    const withoutRif = registerBusinessSchema.safeParse({
      nombreNegocio: 'Bodegón El Ávila',
      rif: '',
      nombre: 'Carlos Méndez',
      correo: 'carlos@tubodegon.com',
      contrasena: 'password123',
    })
    expect(withoutRif.success).toBe(true)

    const validRif = registerBusinessSchema.safeParse({
      nombreNegocio: 'Bodegón El Ávila',
      rif: 'J-12345678-9',
      nombre: 'Carlos Méndez',
      correo: 'carlos@tubodegon.com',
      contrasena: 'password123',
    })
    expect(validRif.success).toBe(true)

    const badRif = registerBusinessSchema.safeParse({
      nombreNegocio: 'Bodegón El Ávila',
      rif: '12345',
      nombre: 'Carlos Méndez',
      correo: 'carlos@tubodegon.com',
      contrasena: 'short',
    })
    expect(badRif.success).toBe(false)
  })

  it('validates recovery email', () => {
    expect(recoverPasswordSchema.safeParse({ correo: 'carlos@tubodegon.com' }).success).toBe(true)
    expect(recoverPasswordSchema.safeParse({ correo: 'no-es-correo' }).success).toBe(false)
  })
})
