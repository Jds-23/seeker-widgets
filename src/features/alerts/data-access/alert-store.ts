import { useMemo } from 'react'
import { createMMKV, useMMKVString } from 'react-native-mmkv'

import type { TradeSide } from '@/features/trade/util/trade-plan'
import type { Snapshot } from '@/lib/snapshot-widget'

const storage = createMMKV({ id: 'alerts' })

const ALERTS_KEY = 'alerts'
const PRICES_KEY = 'prices'
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000

export interface PriceAlert {
  createdAt: number
  from: number
  hitPrice?: number
  id: string
  mint: string
  side: TradeSide
  symbol: string
  target: number
  token: string
}

type StoredAlert = Omit<PriceAlert, 'id'> & { id?: string }

export type AlertPrices = Record<string, number>

function parseJson<T>(raw: string | undefined): T | null {
  try {
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function parseAlerts(raw: string | undefined): PriceAlert[] {
  const now = Date.now()
  return (parseJson<StoredAlert[]>(raw) ?? [])
    .filter(({ createdAt, hitPrice }) => hitPrice !== undefined || !(now - createdAt > MAX_AGE_MS))
    .map((alert) => ({ ...alert, id: alert.id ?? alert.mint }))
}

export function getAlerts(): PriceAlert[] {
  return parseAlerts(storage.getString(ALERTS_KEY))
}

export function useAllAlerts(): PriceAlert[] {
  const [raw] = useMMKVString(ALERTS_KEY, storage)
  return useMemo(() => parseAlerts(raw), [raw])
}

export function useAlerts(mint: string): PriceAlert[] {
  const alerts = useAllAlerts()
  return useMemo(() => alerts.filter((alert) => alert.mint === mint), [alerts, mint])
}

function writeAlerts(alerts: PriceAlert[]) {
  storage.set(ALERTS_KEY, JSON.stringify(alerts))
}

export function setAlert(alert: PriceAlert) {
  writeAlerts([...getAlerts().filter(({ id }) => id !== alert.id), alert])
}

export function removeAlertById(id: string) {
  writeAlerts(getAlerts().filter((alert) => alert.id !== id))
}

export function markHit({ id, price }: { id: string; price: number }) {
  writeAlerts(getAlerts().map((alert) => (alert.id === id ? { ...alert, hitPrice: price } : alert)))
}

export function getCachedPrices() {
  return parseJson<Snapshot<AlertPrices>>(storage.getString(PRICES_KEY))
}

export function setCachedPrices(data: AlertPrices) {
  storage.set(PRICES_KEY, JSON.stringify({ data, updatedAt: Date.now() }))
}
