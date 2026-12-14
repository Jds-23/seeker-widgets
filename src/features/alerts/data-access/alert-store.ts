import { createMMKV } from 'react-native-mmkv'

import type { TradeSide } from '@/features/trade/util/trade-plan'

const storage = createMMKV({ id: 'alerts' })

const ALERTS_KEY = 'alerts'

export interface PriceAlert {
  from: number
  hitPrice?: number
  mint: string
  side: TradeSide
  symbol: string
  target: number
}

export function getAlerts(): PriceAlert[] {
  try {
    return JSON.parse(storage.getString(ALERTS_KEY) ?? '[]')
  } catch {
    return []
  }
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

export function markHit(mint: string, price: number) {
  writeAlerts(getAlerts().map((alert) => (alert.mint === mint ? { ...alert, hitPrice: price } : alert)))
}
