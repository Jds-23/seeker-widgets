import { WRAPPED_SOL_MINT } from '@/features/portfolio/data-access/coingecko-portfolio'
import { JupiterError, type JupiterOrder } from '@/features/trade/data-access/jupiter'

import type { TradeAsset } from './trade-plan'

const GAS_ERROR_ROUTERS = ['dflow', 'metis', 'okx']

export function formatAmount(raw: bigint, { decimals, symbol }: Omit<TradeAsset, 'mint'>) {
  const digits = raw.toString().padStart(decimals + 1, '0')
  const whole = digits.slice(0, digits.length - decimals)
  const fraction = digits.slice(digits.length - decimals)
  const kept = whole === '0' ? fraction.search(/[1-9]/) + 4 : Math.max(0, 6 - whole.length)
  const shown = fraction.slice(0, kept).replace(/0+$/, '')
  return `${whole.replace(/\B(?=(\d{3})+$)/g, ',')}${shown && `.${shown}`} ${symbol}`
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

export function describeUnsignableOrder({ errorCode, router }: JupiterOrder, pay: TradeAsset) {
  if (errorCode === 1) {
    return describeShortage(pay)
  }
  if (errorCode === 2 && GAS_ERROR_ROUTERS.includes(router ?? '')) {
    return 'Not enough SOL for the network fee.'
  }
  return 'Jupiter cannot prepare this trade right now. Try another amount, or try again in a minute.'
}
