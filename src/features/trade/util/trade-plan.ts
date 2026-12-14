import { WRAPPED_SOL_MINT } from '@/features/portfolio/data-access/coingecko-portfolio'

export type TradeSide = 'buy' | 'sell'

export interface TradeAsset {
  decimals: number
  mint: string
  symbol: string
}

export const SOL_RESERVE = 10_000_000n

const SOL: TradeAsset = { decimals: 9, mint: WRAPPED_SOL_MINT, symbol: 'SOL' }
const USDC: TradeAsset = { decimals: 6, mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', symbol: 'USDC' }

const BUY_SOL_CHOICES = [
  { label: '0.05 SOL', value: 50_000_000n },
  { label: '0.1 SOL', value: 100_000_000n },
  { label: '0.5 SOL', value: 500_000_000n },
]
const BUY_USDC_CHOICES = [
  { label: '10 USDC', value: 10_000_000n },
  { label: '25 USDC', value: 25_000_000n },
  { label: '50 USDC', value: 50_000_000n },
]
const SELL_CHOICES = [
  { label: '25%', value: 25n },
  { label: '50%', value: 50n },
  { label: 'All', value: 100n },
]

export function getSpendable(mint: string, balance: bigint) {
  if (mint !== WRAPPED_SOL_MINT) {
    return balance
  }
  return balance > SOL_RESERVE ? balance - SOL_RESERVE : 0n
}

export function getTradePlan(coin: TradeAsset, side: TradeSide) {
  const isSol = coin.mint === WRAPPED_SOL_MINT
  const asset = isSol ? SOL : coin
  const cash = isSol ? USDC : SOL
  return side === 'buy'
    ? { asset, choices: isSol ? BUY_USDC_CHOICES : BUY_SOL_CHOICES, get: asset, pay: cash }
    : { asset, choices: SELL_CHOICES, get: cash, pay: asset }
}
