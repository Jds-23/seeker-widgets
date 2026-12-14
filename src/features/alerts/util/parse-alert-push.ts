import { isAddress } from '@solana/kit'

import type { TradeSide } from '@/features/trade/util/trade-plan'

export interface AlertPush {
  mint: string
  price: number
  side: TradeSide
  target: number
}

export function parseAlertPush(value: unknown): AlertPush | null {
  if (typeof value !== 'object' || value === null) {
    return null
  }
  const { mint, price, side, target } = value as Record<string, unknown>
  if (
    typeof mint !== 'string' ||
    !isAddress(mint) ||
    typeof price !== 'number' ||
    typeof target !== 'number' ||
    (side !== 'buy' && side !== 'sell')
  ) {
    return null
  }
  return { mint, price, side, target }
}
