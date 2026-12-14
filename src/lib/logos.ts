import { createMMKV } from 'react-native-mmkv'
import { fromByteArray } from 'react-native-quick-base64'

const storage = createMMKV({ id: 'logos' })

const LOGO_MAX_BYTES = 300_000
const LOGO_TYPES = ['image/gif', 'image/jpeg', 'image/png', 'image/webp']
const LOGO_SETS = ['alerts', 'board', 'portfolio', 'trending', 'whales', 'winners'] as const

export type LogoSet = (typeof LOGO_SETS)[number]

function readSet(set: LogoSet): Record<string, string | null> {
  try {
    return JSON.parse(storage.getString(set) ?? '{}')
  } catch {
    return {}
  }
}

export function getLogos(): Record<string, string | null> {
  const logos: Record<string, string | null> = {}
  for (const set of LOGO_SETS) {
    for (const [id, logo] of Object.entries(readSet(set))) {
      logos[id] = logo ?? logos[id] ?? null
    }
  }
  return logos
}

async function fetchLogo(imageUrl: string): Promise<string | null> {
  try {
    // The image server refuses Android's default client name (okhttp), so send the app's own.
    const response = await fetch(imageUrl, { headers: { 'User-Agent': 'tape/1.0' } })
    if (!response.ok) {
      return null
    }
    // Only formats Android can decode, and nothing big enough to slow the widget down.
    const type = response.headers.get('content-type')?.split(';')[0] ?? ''
    const bytes = new Uint8Array(await response.arrayBuffer())
    return LOGO_TYPES.includes(type) && bytes.length <= LOGO_MAX_BYTES
      ? `data:${type};base64,${fromByteArray(bytes)}`
      : null
  } catch {
    return null
  }
}

export async function refreshLogos(set: LogoSet, coins: { id: string; imageUrl: string | null }[]): Promise<void> {
  const cached = getLogos()
  const entries = await Promise.all(
    coins.map(async ({ id, imageUrl }) => [id, cached[id] ?? (imageUrl ? await fetchLogo(imageUrl) : null)]),
  )
  storage.set(set, JSON.stringify(Object.fromEntries(entries)))
}
