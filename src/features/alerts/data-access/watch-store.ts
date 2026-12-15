import { createMMKV, useMMKVBoolean } from 'react-native-mmkv'

import { getCachedSnapshot } from '@/features/portfolio/data-access/portfolio-store'
import { CASH_MINTS } from '@/features/search/util/parse-query'
import { logError } from '@/lib/debug-log'

import { getDeviceToken, getPushToken } from './push'
import { deleteWatch, postWatch } from './watch-api'

const storage = createMMKV({ id: 'watch' })

const ON_KEY = 'on'
const SENT_KEY = 'sent'
const FAILED_KEY = 'failed'
const MAX_MINTS = 20
// The server forgets a watch after 7 days. Re-sending the same list every 6 hours keeps it alive
// from any app open or background widget refresh, without a request on every call.
const RESEND_MS = 6 * 60 * 60 * 1000
// After a failed sync (offline, 409 full, 429), wait before trying the same list again.
const RETRY_MS = 15 * 60 * 1000

interface SentWatch {
  at: number
  key: string
}

let inFlight: { key: string; promise: Promise<void> } | null = null

function readSent(storageKey = SENT_KEY): SentWatch | null {
  const raw = storage.getString(storageKey)
  if (!raw) {
    return null
  }
  try {
    return JSON.parse(raw) as SentWatch
  } catch {
    return null
  }
}

export function isWatchOn() {
  return storage.getBoolean(ON_KEY) ?? false
}

export function useWatchOn() {
  const [on] = useMMKVBoolean(ON_KEY, storage)
  return on ?? false
}

function isRecent(entry: SentWatch | null, key: string, windowMs: number) {
  return entry?.key === key && Date.now() - entry.at < windowMs
}

async function sendWatch(picked: string[], key: string): Promise<void> {
  try {
    const token = await getDeviceToken()
    if (picked.length > 0) {
      await postWatch({ mints: picked, token })
    } else {
      await deleteWatch({ token })
    }
    if (isWatchOn()) {
      storage.set(SENT_KEY, JSON.stringify({ at: Date.now(), key }))
      storage.remove(FAILED_KEY)
    }
  } catch (error) {
    storage.set(FAILED_KEY, JSON.stringify({ at: Date.now(), key }))
    logError('watch sync', error)
  }
}

/** Never throws: safe to fire from background widget refreshes. */
export async function syncWatch(mints: string[]): Promise<void> {
  if (!isWatchOn()) {
    return
  }
  const picked = [...new Set(mints.filter((mint) => !CASH_MINTS.has(mint)))].slice(0, MAX_MINTS)
  const key = [...picked].sort().join(',')
  if (isRecent(readSent(), key, RESEND_MS) || isRecent(readSent(FAILED_KEY), key, RETRY_MS)) {
    return
  }
  if (inFlight?.key === key) {
    return inFlight.promise
  }
  const promise = sendWatch(picked, key).finally(() => {
    if (inFlight?.promise === promise) {
      inFlight = null
    }
  })
  inFlight = { key, promise }
  return promise
}

/**
 * Re-syncs the watch from the cached portfolio snapshot (app open, background widget refresh).
 * Skips when there is no snapshot yet, so a missing cache never deletes the server-side watch.
 */
export async function syncWatchFromCache(): Promise<void> {
  if (!isWatchOn()) {
    return
  }
  const snapshot = getCachedSnapshot()
  if (!snapshot) {
    return
  }
  await syncWatch(snapshot.holdings.map((holding) => holding.tokenAddress))
}

export async function turnWatchOn(): Promise<'denied' | 'on'> {
  const push = await getPushToken()
  if (push.status === 'denied') {
    return 'denied'
  }
  storage.set(ON_KEY, true)
  storage.remove(SENT_KEY)
  storage.remove(FAILED_KEY)
  await syncWatch(getCachedSnapshot()?.holdings.map((holding) => holding.tokenAddress) ?? [])
  return 'on'
}

export async function turnWatchOff(): Promise<void> {
  try {
    await deleteWatch({ token: await getDeviceToken() })
  } catch (error) {
    logError('watch off', error)
  }
  storage.set(ON_KEY, false)
  storage.remove(SENT_KEY)
  storage.remove(FAILED_KEY)
}
