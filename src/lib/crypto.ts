const PBKDF2_ITERATIONS = 100_000
const SALT_BYTES = 16
const KEY_BYTES = 32

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

function fromHex(hex: string): Uint8Array {
  const clean = hex.trim()
  const bytes = new Uint8Array(clean.length / 2)
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16)
  }
  return bytes
}

function getCrypto(): Crypto {
  const cryptoApi = globalThis.crypto
  if (!cryptoApi?.subtle) {
    throw new Error('Web Crypto API no está disponible en este entorno.')
  }
  return cryptoApi
}

export interface PasswordHashRecord {
  hash: string
  salt: string
}

/**
 * Genera un identificador único criptográfico.
 */
export function generateId(): string {
  return getCrypto().randomUUID()
}

/**
 * Genera un salt aleatorio y deriva un hash PBKDF2-SHA256 usando Web Crypto API.
 * Nunca almacena secretos en texto plano.
 */
export async function hashSecret(secret: string, existingSaltHex?: string): Promise<PasswordHashRecord> {
  const cryptoApi = getCrypto()
  const encoder = new TextEncoder()
  const saltBytes = existingSaltHex
    ? fromHex(existingSaltHex)
    : cryptoApi.getRandomValues(new Uint8Array(SALT_BYTES))

  const keyMaterial = await cryptoApi.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'PBKDF2' },
    false,
    ['deriveBits'],
  )

  const derivedBits = await cryptoApi.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    KEY_BYTES * 8,
  )

  return {
    hash: toHex(new Uint8Array(derivedBits)),
    salt: toHex(saltBytes),
  }
}

/**
 * Verifica un secreto en texto plano contra su hash PBKDF2 y salt almacenados.
 */
export async function verifySecret(
  secret: string,
  expectedHash: string,
  saltHex: string,
): Promise<boolean> {
  if (!secret || !expectedHash || !saltHex) return false
  const derived = await hashSecret(secret, saltHex)
  if (derived.hash.length !== expectedHash.length) return false

  let mismatch = 0
  for (let i = 0; i < derived.hash.length; i++) {
    mismatch |= derived.hash.charCodeAt(i) ^ expectedHash.charCodeAt(i)
  }
  return mismatch === 0
}

/**
 * Genera un código de recuperación legible de un solo uso (ej. BRINDO-A7K9-M2P4-X8Q3).
 */
export function generateRecoveryCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = getCrypto().getRandomValues(new Uint8Array(12))
  let chars = ''
  for (let i = 0; i < bytes.length; i++) {
    chars += alphabet[bytes[i] % alphabet.length]
  }
  return `BRINDO-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`
}
