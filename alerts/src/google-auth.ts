const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const SCOPE = 'https://www.googleapis.com/auth/firebase.messaging'
const EXPIRY_MARGIN_MS = 5 * 60 * 1000

interface ServiceAccount {
  client_email: string
  private_key: string
  project_id: string
}

export interface GoogleAuth {
  accessToken: string
  projectId: string
}

let cached: (GoogleAuth & { expiresAt: number }) | null = null

export function clearGoogleAuth() {
  cached = null
}

function encodeJson(value: object) {
  return new TextEncoder().encode(JSON.stringify(value)).toBase64({ alphabet: 'base64url', omitPadding: true })
}

async function signJwt({ client_email, private_key }: ServiceAccount) {
  const issuedAt = Math.floor(Date.now() / 1000)
  const claims = { iss: client_email, scope: SCOPE, aud: TOKEN_URL, iat: issuedAt, exp: issuedAt + 3600 }
  const unsigned = `${encodeJson({ alg: 'RS256', typ: 'JWT' })}.${encodeJson(claims)}`
  const key = await crypto.subtle.importKey(
    'pkcs8',
    Uint8Array.fromBase64(private_key.replace(/-----[A-Z ]+-----/g, '')),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned))
  return `${unsigned}.${new Uint8Array(signature).toBase64({ alphabet: 'base64url', omitPadding: true })}`
}

export async function getGoogleAuth(serviceAccount: string): Promise<GoogleAuth | null> {
  if (cached && Date.now() < cached.expiresAt) {
    return cached
  }
  try {
    const account: ServiceAccount = JSON.parse(serviceAccount)
    const response = await fetch(TOKEN_URL, {
      body: new URLSearchParams({
        assertion: await signJwt(account),
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      }),
      method: 'POST',
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) {
      console.error(`Google auth answered ${response.status}`)
      await response.body?.cancel()
      return null
    }
    const { access_token, expires_in } = await response.json<{ access_token: string; expires_in: number }>()
    cached = {
      accessToken: access_token,
      expiresAt: Date.now() + expires_in * 1000 - EXPIRY_MARGIN_MS,
      projectId: account.project_id,
    }
    return cached
  } catch {
    console.error('Google auth failed')
    return null
  }
}
