import { WRAPPED_SOL_MINT } from '@/features/portfolio/data-access/coingecko-portfolio'
import { JupiterError, type JupiterOrder } from '@/features/trade/data-access/jupiter'

import type { TradeAsset } from './trade-plan'

const GAS_ERROR_ROUTERS = ['dflow', 'metis', 'okx']

function splitAmount(raw: bigint, decimals: number) {
  const digits = raw.toString().padStart(decimals + 1, '0')
  return { fraction: digits.slice(digits.length - decimals), whole: digits.slice(0, digits.length - decimals) }
}

function joinAmount(whole: string, fraction: string, symbol: string) {
  const shown = fraction.replace(/0+$/, '')
  return `${whole.replace(/\B(?=(\d{3})+$)/g, ',')}${shown && `.${shown}`} ${symbol}`
}

export function formatExactAmount(raw: bigint, { decimals, symbol }: Omit<TradeAsset, 'mint'>) {
  const { fraction, whole } = splitAmount(raw, decimals)
  return joinAmount(whole, fraction, symbol)
}

export function formatAmount(raw: bigint, { decimals, symbol }: Omit<TradeAsset, 'mint'>) {
  const { fraction, whole } = splitAmount(raw, decimals)
  const kept = whole === '0' ? fraction.search(/[1-9]/) + 4 : Math.max(0, 6 - whole.length)
  return joinAmount(whole, fraction.slice(0, kept), symbol)
}

export function getPriceLoss({ priceImpact }: JupiterOrder) {
  return typeof priceImpact === 'number' && Number.isFinite(priceImpact) ? -priceImpact : null
}

export function formatPriceImpact(order: JupiterOrder) {
  const loss = getPriceLoss(order)
  if (loss === null) {
    return 'Unknown'
  }
  return loss < 0.01 ? 'Under 0.01%' : `${loss.toFixed(2)}%`
}

export function formatFees(order: JupiterOrder) {
  const swapFee = `${(order.feeBps ?? 0) / 100}%`
  if (!order.transaction) {
    return `${swapFee} + network fee`
  }
  const lamports = order.gasless
    ? 0
    : (order.signatureFeeLamports ?? 0) + (order.prioritizationFeeLamports ?? 0) + (order.rentFeeLamports ?? 0)
  return lamports === 0
    ? `${swapFee}. No network fee`
    : `${swapFee} + ${formatAmount(BigInt(lamports), { decimals: 9, symbol: 'SOL' })}`
}

export function describeShortage({ mint, symbol }: TradeAsset) {
  return mint === WRAPPED_SOL_MINT
    ? 'Not enough SOL for this. We keep 0.01 SOL back for fees.'
    : `Not enough ${symbol} for this.`
}

export function describeOrderError(error: Error) {
  if (!(error instanceof JupiterError)) {
    return 'No connection. Check your internet and try again.'
  }
  if (error.status === 400) {
    return 'Not tradable yet. Jupiter has no way to swap this coin right now.'
  }
  if (error.status === 429) {
    return 'Too many requests, try again in a minute.'
  }
  return 'Jupiter is not answering right now. Try again in a minute.'
}

function isShortForFees({ errorCode, router }: JupiterOrder) {
  return errorCode === 2 && GAS_ERROR_ROUTERS.includes(router ?? '')
}

export function isShortOfSol(order: JupiterOrder, pay: TradeAsset) {
  return !order.transaction && (isShortForFees(order) || (order.errorCode === 1 && pay.mint === WRAPPED_SOL_MINT))
}

export function describeUnsignableOrder(order: JupiterOrder, pay: TradeAsset) {
  if (order.errorCode === 1) {
    return describeShortage(pay)
  }
  if (isShortForFees(order)) {
    return 'Not enough SOL for the network fee.'
  }
  return 'Jupiter cannot prepare this trade right now. Try another amount, or try again in a minute.'
}
