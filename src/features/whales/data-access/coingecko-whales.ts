import { fetchWatchedCoins, type WatchedCoin } from '@/features/memes/data-access/coingecko-memes'
import { coingeckoGet } from '@/lib/coingecko'
import { refreshLogos } from '@/lib/logos'
import { withDeadline } from '@/lib/with-timeout'

const HOUR_MS = 60 * 60 * 1000
const MIN_TRADE_USD = 500
const REQUEST_STEPS_USD = [5000, 2500, 1000, 500]
const LIQUIDITY_SHARE = 0.01
const MAX_TRADE_PAGES = 3
const MAX_PROFIT_CHECKS = 3
const MAX_HUMAN_TOKENS = 1000
const MAX_HUMAN_PROFIT_USD = 10_000_000
const TRADES_TIMEOUT_MS = 8_000
const PROFIT_TIMEOUT_MS = 3_000
const BUBBLES = 3

export interface BigTrades {
  boughtUsd: number
  buyerCount: number
  lastBuyAt: number | null
  soldUsd: number
  thresholdUsd: number
  topBuyerProfitUsd: number | null
}

export interface BigWalletRow {
  boughtUsd: number
  isYoung: boolean
  lastBuyAt: number
  mint: string
  symbol: string
}

interface TradesResponse {
  data: {
    attributes: {
      block_timestamp: string
      kind: string
      tx_from_address: string
      volume_in_usd: string
    }
  }[]
  meta?: { next_cursor: string | null }
}

interface PnlResponse {
  data: {
    attributes: {
      total_realized_pnl_usd: string
      total_tokens: number
      total_unrealized_pnl_usd: string
    }
  }
}

interface Trade {
  at: number
  isBuy: boolean
  usd: number
  wallet: string
}

function thresholdFor(liquidityUsd: number) {
  return Math.max(MIN_TRADE_USD, Math.ceil(liquidityUsd * LIQUIDITY_SHARE))
}

function requestThresholdFor(thresholdUsd: number) {
  return REQUEST_STEPS_USD.find((step) => step <= thresholdUsd) ?? MIN_TRADE_USD
}

async function fetchLastHourTrades(mint: string, thresholdUsd: number, now: number): Promise<Trade[]> {
  const path = `/onchain/networks/solana/tokens/${mint}/trades?trade_volume_in_usd_greater_than=${requestThresholdFor(thresholdUsd)}`
  const since = now - HOUR_MS
  const trades: Trade[] = []
  let cursor: string | null = null

  for (let page = 0; page < MAX_TRADE_PAGES; page++) {
    const response: TradesResponse = await coingeckoGet<TradesResponse>(
      cursor ? `${path}&cursor=${encodeURIComponent(cursor)}` : path,
    )
    const pageTrades = response.data.map(({ attributes }) => ({
      at: Date.parse(attributes.block_timestamp),
      isBuy: attributes.kind === 'buy',
      usd: Number(attributes.volume_in_usd),
      wallet: attributes.tx_from_address,
    }))
    trades.push(...pageTrades.filter(({ at, usd }) => at >= since && usd >= thresholdUsd))
    cursor = response.meta?.next_cursor ?? null
    const oldest = pageTrades.at(-1)
    if (!cursor || !oldest || oldest.at < since) {
      break
    }
  }
  return trades
}

async function fetchWallet(address: string) {
  try {
    const { data } = await withDeadline(
      PROFIT_TIMEOUT_MS,
      coingeckoGet<PnlResponse>(`/onchain/wallets/${address}/pnl?networks=solana&per_page=1`),
    )
    const { total_realized_pnl_usd, total_tokens, total_unrealized_pnl_usd } = data.attributes
    const profitUsd = Number(total_realized_pnl_usd) + Number(total_unrealized_pnl_usd)
    return Number.isFinite(profitUsd)
      ? { isBot: total_tokens > MAX_HUMAN_TOKENS || Math.abs(profitUsd) > MAX_HUMAN_PROFIT_USD, profitUsd }
      : null
  } catch {
    return null
  }
}

function sumUsd(trades: Trade[]) {
  return trades.reduce((sum, { usd }) => sum + usd, 0)
}

function topBuyerOf(trades: Trade[]) {
  const bought = new Map<string, number>()
  for (const { isBuy, usd, wallet } of trades) {
    if (isBuy) {
      bought.set(wallet, (bought.get(wallet) ?? 0) + usd)
    }
  }
  return [...bought].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
}

async function summarize(allTrades: Trade[], thresholdUsd: number): Promise<BigTrades> {
  let trades = allTrades
  let topBuyerProfitUsd: number | null = null

  for (let check = 0; check < MAX_PROFIT_CHECKS; check++) {
    const topBuyer = topBuyerOf(trades)
    const wallet = topBuyer ? await fetchWallet(topBuyer) : null
    if (!wallet?.isBot) {
      topBuyerProfitUsd = wallet?.profitUsd ?? null
      break
    }
    trades = trades.filter((trade) => trade.wallet !== topBuyer)
  }

  const buys = trades.filter(({ isBuy }) => isBuy)
  return {
    boughtUsd: sumUsd(buys),
    buyerCount: new Set(buys.map(({ wallet }) => wallet)).size,
    lastBuyAt: buys.length === 0 ? null : Math.max(...buys.map(({ at }) => at)),
    soldUsd: sumUsd(trades.filter(({ isBuy }) => !isBuy)),
    thresholdUsd,
    topBuyerProfitUsd,
  }
}

export async function fetchBigTrades(mint: string, liquidityUsd: number, now: number): Promise<BigTrades> {
  const thresholdUsd = thresholdFor(liquidityUsd)
  return summarize(await fetchLastHourTrades(mint, thresholdUsd, now), thresholdUsd)
}

async function findCandidates(coins: WatchedCoin[], now: number) {
  const results = await Promise.allSettled(
    coins.map(async (coin) => {
      const thresholdUsd = thresholdFor(coin.liquidityUsd)
      const trades = await withDeadline(TRADES_TIMEOUT_MS, fetchLastHourTrades(coin.mint, thresholdUsd, now))
      return { boughtUsd: sumUsd(trades.filter(({ isBuy }) => isBuy)), coin, thresholdUsd, trades }
    }),
  )
  const failed = results.find((result) => result.status === 'rejected')
  if (failed && results.every((result) => result.status === 'rejected')) {
    throw failed.reason
  }
  return results
    .flatMap((result) => (result.status === 'fulfilled' && result.value.boughtUsd > 0 ? [result.value] : []))
    .sort((a, b) => b.boughtUsd - a.boughtUsd)
}

export async function fetchBigWallets(): Promise<BigWalletRow[]> {
  const coins = await fetchWatchedCoins()
  const candidates = await findCandidates(coins, Date.now())
  let found: (BigWalletRow & { imageUrl: string | null })[] = []

  while (candidates.length > 0 && (found.length < BUBBLES || found[BUBBLES - 1].boughtUsd < candidates[0].boughtUsd)) {
    const checked = await Promise.all(
      candidates.splice(0, BUBBLES).map(async ({ coin, thresholdUsd, trades }) => {
        const { boughtUsd, lastBuyAt } = await summarize(trades, thresholdUsd)
        const { imageUrl, isYoung, mint, symbol } = coin
        return lastBuyAt === null ? [] : [{ boughtUsd, imageUrl, isYoung, lastBuyAt, mint, symbol }]
      }),
    )
    found = [...found, ...checked.flat()].sort((a, b) => b.boughtUsd - a.boughtUsd)
  }

  const picked = found.slice(0, BUBBLES)
  await refreshLogos(
    'whales',
    picked.map(({ imageUrl, mint }) => ({ id: mint, imageUrl })),
  )
  return picked.map(({ boughtUsd, isYoung, lastBuyAt, mint, symbol }) => ({
    boughtUsd,
    isYoung,
    lastBuyAt,
    mint,
    symbol,
  }))
}
