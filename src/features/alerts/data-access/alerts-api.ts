import type { TradeSide } from '@/features/trade/util/trade-plan'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { withTimeout } from '@/lib/with-timeout'

const REQUEST_TIMEOUT_MS = 15 * 1000
const HIDDEN_CHARACTERS = /[\p{C}\p{Zl}\p{Zp}]/gu
const MAX_SYMBOL_LENGTH = 20
const UNAVAILABLE_MESSAGE = 'Price alerts are not available right now. Try again later.'

export const ALERTS_URL = process.env.EXPO_PUBLIC_ALERTS_URL

export function cleanSymbol(symbol: string, mint: string) {
  const clean = [...symbol.replace(HIDDEN_CHARACTERS, '').trim()].slice(0, MAX_SYMBOL_LENGTH).join('').trim()
  return clean || ellipsify(mint, 4)
}

async function readMessage(response: Response) {
  try {
    const { error } = await response.json()
    return typeof error === 'string' ? error : UNAVAILABLE_MESSAGE
  } catch {
    return UNAVAILABLE_MESSAGE
  }
}

async function alertsRequest(method: 'DELETE' | 'POST', body: object) {
  if (!ALERTS_URL) {
    throw new Error('Missing EXPO_PUBLIC_ALERTS_URL in .env')
  }

  await withTimeout(REQUEST_TIMEOUT_MS, async (signal) => {
    let response: Response
    try {
      response = await fetch(`${ALERTS_URL}/alerts`, {
        body: JSON.stringify(body),
        headers: { accept: 'application/json', 'content-type': 'application/json' },
        method,
        signal,
      })
    } catch {
      throw new Error(
        signal.aborted
          ? 'The network is too slow right now. Try again.'
          : 'No connection. Check your internet and try again.',
      )
    }

    if (response.status === 409) {
      throw new Error(await readMessage(response))
    }
    if (response.status === 429) {
      throw new Error('Too many requests, try again in a minute.')
    }
    if (!response.ok) {
      throw new Error(UNAVAILABLE_MESSAGE)
    }
  })
}

export async function postAlert({
  from,
  id,
  mint,
  side,
  symbol,
  target,
  token,
}: {
  from: number
  id: string
  mint: string
  side: TradeSide
  symbol: string
  target: number
  token: string
}) {
  await alertsRequest('POST', {
    id,
    isAbove: target > from,
    mint,
    side,
    symbol,
    target,
    token,
  })
}

export async function deleteAlert({ id, mint, token }: { id: string; mint: string; token: string }) {
  await alertsRequest('DELETE', { id, mint, token })
}
