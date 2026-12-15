import { isAddress } from '@solana/kit'

import type { TradeSide } from '@/features/trade/util/trade-plan'

export interface AlertPush {
  id: string
  kind: 'price' | 'rug' | 'whale'
  mint: string
  price: number
  side: TradeSide
  target: number | null
}

export function parseAlertPush(value: unknown): AlertPush | null {
  if (typeof value !== 'object' || value === null) {
    return null
  }
  const { id, kind = 'price', mint, price, side, target } = value as Record<string, unknown>
  if (
    (kind !== 'price' && kind !== 'rug' && kind !== 'whale') ||
    (id !== undefined && typeof id !== 'string') ||
    typeof mint !== 'string' ||
    !isAddress(mint) ||
    typeof price !== 'number' ||
    (side !== 'buy' && side !== 'sell') ||
    (kind === 'price' ? typeof target !== 'number' : target !== undefined && typeof target !== 'number')
  ) {
    return null
  }
  return { id: id ?? mint, kind, mint, price, side, target: typeof target === 'number' ? target : null }
}
