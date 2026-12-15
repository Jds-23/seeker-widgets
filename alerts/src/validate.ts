import type { Alert, AlertKey } from './types'

export const MINT_PATTERN = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/
export const TOKEN_PATTERN = /^[\w:.-]{1,4096}$/
const ID_PATTERN = /^[\w-]{1,64}$/
const HIDDEN_CHARACTERS = /[\p{C}\p{Zl}\p{Zp}]/gu
const MAX_SYMBOL_LENGTH = 20

type Body = Record<string, unknown>

export function parseKey({ token, id, mint }: Body): AlertKey | string {
  if (typeof token !== 'string' || !TOKEN_PATTERN.test(token)) {
    return 'Invalid token'
  }
  const alertId = id ?? mint
  if (typeof alertId !== 'string' || !ID_PATTERN.test(alertId)) {
    return 'Invalid id'
  }
  return { token, id: alertId }
}

export function parseAlert(body: Body): Alert | string {
  const { mint, target, isAbove, side } = body
  if (typeof mint !== 'string' || !MINT_PATTERN.test(mint)) {
    return 'Invalid mint'
  }
  const key = parseKey(body)
  if (typeof key === 'string') {
    return key
  }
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
  return { ...key, mint, symbol, target, isAbove, side }
}
