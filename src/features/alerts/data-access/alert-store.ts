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
  mint: string
  side: TradeSide
  symbol: string
  target: number
  token: string
}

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
  return (parseJson<PriceAlert[]>(raw) ?? []).filter(
    ({ createdAt, hitPrice }) => hitPrice !== undefined || !(now - createdAt > MAX_AGE_MS),
  )
}

export function getAlerts(): PriceAlert[] {
  return parseAlerts(storage.getString(ALERTS_KEY))
}

export function useAlert(mint: string): PriceAlert | undefined {
  const [raw] = useMMKVString(ALERTS_KEY, storage)
  return useMemo(() => parseAlerts(raw).find((alert) => alert.mint === mint), [mint, raw])
}

function writeAlerts(alerts: PriceAlert[]) {
  storage.set(ALERTS_KEY, JSON.stringify(alerts))
}

export function setAlert(alert: PriceAlert) {
  writeAlerts([...getAlerts().filter(({ mint }) => mint !== alert.mint), alert])
}

export function removeAlert(mint: string) {
  writeAlerts(getAlerts().filter((alert) => alert.mint !== mint))
}

export function markHit({ mint, price, target }: { mint: string; price: number; target: number }) {
  writeAlerts(
    getAlerts().map((alert) =>
      alert.mint === mint && alert.target === target ? { ...alert, hitPrice: price } : alert,
    ),
  )
}

export function getCachedPrices() {
  return parseJson<Snapshot<AlertPrices>>(storage.getString(PRICES_KEY))
}

export function setCachedPrices(data: AlertPrices) {
  storage.set(PRICES_KEY, JSON.stringify({ data, updatedAt: Date.now() }))
}
