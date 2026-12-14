import type { Alert, AlertKey } from './types'

const MINT_PATTERN = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/
const TOKEN_PATTERN = /^[\w:.-]{1,4096}$/
const HIDDEN_CHARACTERS = /[\p{C}\p{Zl}\p{Zp}]/gu
const MAX_SYMBOL_LENGTH = 20

type Body = Record<string, unknown>

export function parseKey({ token, mint }: Body): AlertKey | string {
  if (typeof token !== 'string' || !TOKEN_PATTERN.test(token)) {
    return 'Invalid token'
  }
  if (typeof mint !== 'string' || !MINT_PATTERN.test(mint)) {
    return 'Invalid mint'
  }
  return { token, mint }
}

export function parseAlert(body: Body): Alert | string {
  const key = parseKey(body)
  if (typeof key === 'string') {
    return key
  }
  const { target, isAbove, side } = body
  const symbol = typeof body.symbol === 'string' ? body.symbol.replace(HIDDEN_CHARACTERS, '').trim() : ''
  if (!symbol || [...symbol].length > MAX_SYMBOL_LENGTH) {
    return 'Invalid symbol'
  }
  if (typeof target !== 'number' || !Number.isFinite(target) || target <= 0) {
    return 'Invalid target'
  }
  if (typeof isAbove !== 'boolean') {
    return 'Invalid isAbove'
  }
  if (side !== 'sell' && side !== 'buy') {
    return 'Invalid side'
  }
  return { ...key, symbol, target, isAbove, side }
}
