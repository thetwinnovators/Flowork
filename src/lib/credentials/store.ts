import { createCipheriv, createDecipheriv, randomBytes } from 'crypto'
import { createClient } from '@supabase/supabase-js'

const ALGORITHM = 'aes-256-gcm'

// Hard-fail on startup if the encryption key is missing or invalid.
// Silently falling back to a zero key would encrypt credentials with a known
// value, making them trivially decryptable by anyone who knows the fallback.
const rawKey = process.env.CREDENTIAL_ENCRYPTION_KEY
if (!rawKey || rawKey.length !== 64) {
  throw new Error(
    '[credentials/store] CREDENTIAL_ENCRYPTION_KEY must be a 64-character hex string (32 bytes). ' +
    'Generate one with: openssl rand -hex 32'
  )
}
const KEY = Buffer.from(rawKey, 'hex')

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
)

function encrypt(plaintext: string): { encrypted: string; iv: string } {
  const iv = randomBytes(16)
  const cipher = createCipheriv(ALGORITHM, KEY, iv)
  let encrypted = cipher.update(plaintext, 'utf8', 'base64')
  encrypted += cipher.final('base64')
  const authTag = cipher.getAuthTag()
  return {
    encrypted: encrypted + ':' + authTag.toString('base64'),
    iv: iv.toString('base64'),
  }
}

function decrypt(encryptedValue: string, ivBase64: string): string {
  const [encrypted, authTagStr] = encryptedValue.split(':')
  const iv = Buffer.from(ivBase64, 'base64')
  const authTag = Buffer.from(authTagStr, 'base64')
  const decipher = createDecipheriv(ALGORITHM, KEY, iv)
  decipher.setAuthTag(authTag)
  let decrypted = decipher.update(encrypted, 'base64', 'utf8')
  decrypted += decipher.final('utf8')
  return decrypted
}

export async function saveCredential(
  tenantId: string,
  label: string,
  plaintext: string
): Promise<string> {
  const { encrypted, iv } = encrypt(plaintext)

  const { data, error } = await supabase
    .from('portal_credentials')
    .insert({
      tenant_id: tenantId,
      label,
      encrypted_value: encrypted,
      iv,
    })
    .select('id')
    .single()

  if (error) throw new Error(`Failed to save credential: ${error.message}`)
  return data.id
}

/**
 * Fetch and decrypt a credential.
 *
 * `tenantId` is REQUIRED — the service-role client bypasses RLS, so we enforce
 * tenant ownership explicitly to prevent cross-tenant credential access.
 */
export async function getCredential(
  credentialId: string,
  tenantId: string
): Promise<{ username: string; password: string }> {
  const { data, error } = await supabase
    .from('portal_credentials')
    .select('encrypted_value, iv')
    .eq('id', credentialId)
    .eq('tenant_id', tenantId) // explicit ownership check — do not remove
    .single()

  if (error || !data) throw new Error('Credential not found or access denied')

  const decrypted = decrypt(data.encrypted_value, data.iv)

  // NEVER log decrypted values
  return JSON.parse(decrypted) as { username: string; password: string }
}

export async function deleteCredential(
  credentialId: string,
  tenantId: string
): Promise<void> {
  await supabase
    .from('portal_credentials')
    .delete()
    .eq('id', credentialId)
    .eq('tenant_id', tenantId) // explicit ownership check — do not remove
}
