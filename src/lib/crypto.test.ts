import { describe, expect, it } from 'vitest'
import { generateRecoveryCode, hashSecret, verifySecret } from '@/lib/crypto'

describe('crypto (PBKDF2)', () => {
  it('hashes secrets with random salts and verifies them', async () => {
    const first = await hashSecret('MiClaveSegura123')
    const second = await hashSecret('MiClaveSegura123')

    expect(first.hash).not.toBe('MiClaveSegura123')
    expect(first.salt).not.toBe(second.salt)
    expect(first.hash).not.toBe(second.hash)

    expect(await verifySecret('MiClaveSegura123', first.hash, first.salt)).toBe(true)
    expect(await verifySecret('ClaveIncorrecta', first.hash, first.salt)).toBe(false)
  })

  it('generates formatted recovery codes', () => {
    const code = generateRecoveryCode()
    expect(code).toMatch(/^BRINDO-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/)
  })
})
