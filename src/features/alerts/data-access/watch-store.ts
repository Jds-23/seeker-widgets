import { createMMKV, useMMKVBoolean } from 'react-native-mmkv'

import { getCachedSnapshot } from '@/features/portfolio/data-access/portfolio-store'
import { CASH_MINTS } from '@/features/search/util/parse-query'
import { logError } from '@/lib/debug-log'

import { getDeviceToken, getPushToken } from './push'
import { deleteWatch, postWatch } from './watch-api'

const storage = createMMKV({ id: 'watch' })

const ON_KEY = 'on'
const SENT_KEY = 'sent'
const MAX_MINTS = 20
const RESEND_MS = 6 * 60 * 60 * 1000

interface SentWatch {
  at: number
  key: string
}

function readSent(): SentWatch | null {
  const raw = storage.getString(SENT_KEY)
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

export async function syncWatch(mints: string[]): Promise<void> {
  if (!isWatchOn()) {
    return
  }
  try {
    const picked = [...new Set(mints.filter((mint) => !CASH_MINTS.has(mint)))].slice(0, MAX_MINTS)
    const key = [...picked].sort().join(',')
    const sent = readSent()
    if (sent?.key === key && Date.now() - sent.at < RESEND_MS) {
      return
    }
    const token = await getDeviceToken()
    if (picked.length > 0) {
      await postWatch({ mints: picked, token })
    } else {
      await deleteWatch({ token })
    }
    if (isWatchOn()) {
      storage.set(SENT_KEY, JSON.stringify({ at: Date.now(), key }))
    }
  } catch (error) {
    logError('watch sync', error)
  }
}

export async function turnWatchOn(): Promise<'denied' | 'on'> {
  const push = await getPushToken()
  if (push.status === 'denied') {
    return 'denied'
  }
  storage.set(ON_KEY, true)
  storage.remove(SENT_KEY)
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
}
