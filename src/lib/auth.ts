// Server-side authentication and session management

const AUTH_USERNAME = process.env.AUTH_USERNAME || 'admin'
const AUTH_PASSWORD = process.env.AUTH_PASSWORD || 'varshnil'
const AUTH_SECRET =
  process.env.AUTH_SECRET ||
  'carbon_studio_dev_secret_hmac_key_9f7a8b3c1d2e4f5a6b7c8d9e0f1a2b3c'

export const SESSION_COOKIE_NAME = 'carbon_session'
export const SESSION_MAX_AGE = 30 * 24 * 60 * 60 // 30 days

function bufferToHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function hexToUint8Array(hex: string): Uint8Array | null {
  if (hex.length % 2 !== 0) return null
  const bytes = new Uint8Array(hex.length / 2)
  for (let i = 0; i < hex.length; i += 2) {
    const val = parseInt(hex.substring(i, i + 2), 16)
    if (isNaN(val)) return null
    bytes[i / 2] = val
  }
  return bytes
}

async function getCryptoKey(): Promise<CryptoKey> {
  const encoder = new TextEncoder()
  return await crypto.subtle.importKey(
    'raw',
    encoder.encode(AUTH_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  )
}

/**
 * Validates user credentials against server-side environment variables.
 */
export function validateCredentials(username: unknown, password: unknown): boolean {
  if (typeof username !== 'string' || typeof password !== 'string') {
    return false
  }

  const cleanUser = username.trim()
  const cleanPass = password.trim()

  return cleanUser === AUTH_USERNAME && cleanPass === AUTH_PASSWORD
}

/**
 * Generates a cryptographically signed session token.
 */
export async function createSessionToken(username: string): Promise<string> {
  const encoder = new TextEncoder()
  const payloadStr = JSON.stringify({
    u: username,
    iat: Date.now(),
  })

  // Base64Url encode payload
  const payloadB64 = btoa(payloadStr)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

  const key = await getCryptoKey()
  const signatureBuffer = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(payloadB64)
  )

  const signatureHex = bufferToHex(signatureBuffer)
  return `${payloadB64}.${signatureHex}`
}

/**
 * Verifies a session token's cryptographic signature and freshness.
 */
export async function verifySessionToken(
  token: string | undefined | null
): Promise<{ valid: boolean; username?: string }> {
  if (!token || typeof token !== 'string') {
    return { valid: false }
  }

  const parts = token.split('.')
  if (parts.length !== 2) {
    return { valid: false }
  }

  const [payloadB64, signatureHex] = parts
  const sigBytes = hexToUint8Array(signatureHex)
  if (!sigBytes) {
    return { valid: false }
  }

  try {
    const key = await getCryptoKey()
    const encoder = new TextEncoder()

    const isValid = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes as unknown as BufferSource,
      encoder.encode(payloadB64)
    )

    if (!isValid) {
      return { valid: false }
    }

    // Restore base64 standard format
    let b64 = payloadB64.replace(/-/g, '+').replace(/_/g, '/')
    while (b64.length % 4 !== 0) {
      b64 += '='
    }

    const payload = JSON.parse(atob(b64))

    // Check expiration (30 days)
    const now = Date.now()
    const age = (now - payload.iat) / 1000
    if (age > SESSION_MAX_AGE || age < -60) {
      return { valid: false }
    }

    return { valid: true, username: payload.u }
  } catch {
    return { valid: false }
  }
}
