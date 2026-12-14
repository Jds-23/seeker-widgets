import { coingeckoGet } from '@/lib/coingecko'

const MAX_HOLDINGS = 50
const MIN_BOUGHT_SHARE = 0.95
const BACKFILL_TOKENS = 5
// Native SOL is listed under the system program address, which has no price history; wrapped SOL does.
export const WRAPPED_SOL_MINT = 'So11111111111111111111111111111111111111112'
const STABLECOIN_MINTS = [
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
]

export interface PortfolioHolding {
  averageBuyUsd?: number | null
  balance: number
  change24hPct: number | null
  symbol: string
  tokenAddress: string
  valueUsd: number
}

export interface PortfolioSnapshot {
  address: string
  change24hPct: number | null
  change24hUsd: number
  coinCount?: number
  holdings: PortfolioHolding[]
  realizedPnlUsd: number
  totalUsd: number
  unrealizedPnlUsd: number
  updatedAt: number
}

export interface ValuePoint {
  /** Unix time in ms. */
  t: number
  /** Portfolio value in USD. */
  v: number
}

export interface BackfillQuery {
  /** Candles per bar: 1 for day; 1, 4 or 12 for hour. */
  aggregate: number
  limit: number
  resolution: 'day' | 'hour' | 'minute'
}

interface BalancesResponse {
  data: {
    attributes: {
      balances: {
        address: string
        balance: string | null
        balance_raw: string
        decimals: number | null
        h24_price_change_percentage: string | null
        symbol: string | null
        token_type: string
        value_usd: string | null
      }[]
      total_value_usd: string | null
    }
  }
}

interface TokensResponse {
  data: { attributes: { address: string; image_url: string | null } }[]
}

interface TokenStats {
  address: string
  average_buy_price_usd?: string | null
  total_buy_token_amount?: string | null
  total_sell_token_amount?: string | null
}

interface PnlResponse {
  data: {
    attributes: {
      token_stats?: TokenStats[] | null
      total_realized_pnl_usd: string | number | null
      total_unrealized_pnl_usd: string | number | null
    }
  }
}

interface OhlcvResponse {
  data: {
    attributes: {
      // [timestamp (s), open, high, low, close, volume]
      ohlcv_list: number[][]
    }
  }
}

function toNumber(value: string | number | null | undefined) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function parseBalance(balance: BalancesResponse['data']['attributes']['balances'][number]) {
  if (balance.balance !== null) {
    return toNumber(balance.balance)
  }
  return toNumber(balance.balance_raw) / 10 ** (balance.decimals ?? 0)
}

function findAverageBuy(stats: TokenStats[], holdings: PortfolioHolding[], mint: string) {
  const token = stats.find(({ address }) => address === mint)
  const average = toNumber(token?.average_buy_price_usd)
  if (!token || average <= 0 || STABLECOIN_MINTS.includes(mint)) {
    return null
  }
  const held = holdings.reduce((sum, holding) => sum + (holding.tokenAddress === mint ? holding.balance : 0), 0)
  const netBought = toNumber(token.total_buy_token_amount) - toNumber(token.total_sell_token_amount)
  return netBought >= held * MIN_BOUGHT_SHARE ? average : null
}

export async function fetchPortfolio(address: string): Promise<PortfolioSnapshot> {
  const encoded = encodeURIComponent(address)
  const [balances, pnl] = await Promise.all([
    coingeckoGet<BalancesResponse>(`/onchain/wallets/${encoded}/balances?networks=solana`),
    coingeckoGet<PnlResponse>(`/onchain/wallets/${encoded}/pnl?networks=solana&per_page=100&sort=total_buy_usd_desc`),
  ])

  const holdings: PortfolioHolding[] = balances.data.attributes.balances
    .map((balance) => ({
      balance: parseBalance(balance),
      change24hPct: balance.h24_price_change_percentage === null ? null : toNumber(balance.h24_price_change_percentage),
      symbol: balance.symbol ?? '???',
      tokenAddress: balance.token_type === 'native' ? WRAPPED_SOL_MINT : balance.address,
      valueUsd: toNumber(balance.value_usd),
    }))
    .filter((holding) => holding.valueUsd > 0)
    .sort((a, b) => b.valueUsd - a.valueUsd)

  const tokenStats = pnl.data.attributes.token_stats ?? []
  const totalUsd = toNumber(balances.data.attributes.total_value_usd)

  // Value 24h ago = value / (1 + pct/100), so the USD move is value * pct / (100 + pct).
  const change24hUsd = holdings.reduce((sum, holding) => {
    const pct = holding.change24hPct
    if (pct === null || pct <= -100) {
      return sum
    }
    return sum + (holding.valueUsd * pct) / (100 + pct)
  }, 0)
  const valueYesterday = totalUsd - change24hUsd

  return {
    address,
    change24hPct: valueYesterday > 0 ? (change24hUsd / valueYesterday) * 100 : null,
    change24hUsd,
    coinCount: holdings.length,
    holdings: holdings.slice(0, MAX_HOLDINGS).map((holding) => ({
      ...holding,
      averageBuyUsd: findAverageBuy(tokenStats, holdings, holding.tokenAddress),
    })),
    realizedPnlUsd: toNumber(pnl.data.attributes.total_realized_pnl_usd),
    totalUsd,
    unrealizedPnlUsd: toNumber(pnl.data.attributes.total_unrealized_pnl_usd),
    updatedAt: Date.now(),
  }
}

export async function fetchTokenLogos(mints: string[]): Promise<Record<string, string>> {
  const response = await coingeckoGet<TokensResponse>(`/onchain/networks/solana/tokens/multi/${mints.join(',')}`)
  return Object.fromEntries(
    response.data.flatMap(({ attributes: { address, image_url: url } }) =>
      url?.startsWith('https://') ? [[address, url]] : [],
    ),
  )
}

/** Close prices (USD) for a token, oldest first, as [time ms, close]. */
export async function fetchTokenCloses(tokenAddress: string, { aggregate, limit, resolution }: BackfillQuery) {
  const response = await coingeckoGet<OhlcvResponse>(
    `/onchain/networks/solana/tokens/${encodeURIComponent(tokenAddress)}/ohlcv/${resolution}` +
      `?aggregate=${aggregate}&limit=${limit}&include_empty_intervals=true`,
  )
  return response.data.attributes.ohlcv_list
    .map(([timestamp, , , , close]) => [timestamp * 1000, close] as const)
    .filter(([, close]) => Number.isFinite(close) && close > 0)
    .sort((a, b) => a[0] - b[0])
}

/**
 * Estimated portfolio value over time: today's balances priced at past closes.
 * Only the largest holdings are priced; everything else is added as a flat amount.
 * The estimate ignores buys, sells and transfers, so it is labelled as such in the UI.
 */
export async function fetchBackfill(snapshot: PortfolioSnapshot, query: BackfillQuery): Promise<ValuePoint[]> {
  const priced = snapshot.holdings.slice(0, BACKFILL_TOKENS)
  const results = await Promise.allSettled(priced.map((holding) => fetchTokenCloses(holding.tokenAddress, query)))

  const series = priced.flatMap((holding, index) => {
    const result = results[index]
    return result.status === 'fulfilled' && result.value.length > 0 ? [{ closes: result.value, holding }] : []
  })
  if (series.length === 0) {
    return []
  }

  // Anything without price history counts at today's value.
  const flatUsd = snapshot.totalUsd - series.reduce((sum, { holding }) => sum + holding.valueUsd, 0)

  // Use the timestamps of the token with the longest history as the x axis.
  const axis = series.reduce(
    (longest, entry) => (entry.closes.length > longest.length ? entry.closes : longest),
    [...series[0].closes],
  )

  return axis.map(([t]) => {
    const value = series.reduce((sum, { closes, holding }) => {
      const close = closeAt(closes, t)
      return sum + (close === null ? holding.valueUsd : holding.balance * close)
    }, flatUsd)
    return { t, v: Math.max(value, 0) }
  })
}

/** Latest close at or before `t`, or the earliest close if `t` is before the series starts. */
function closeAt(closes: readonly (readonly [number, number])[], t: number) {
  let match: number | null = null
  for (const [time, close] of closes) {
    if (time > t) {
      break
    }
    match = close
  }
  return match ?? closes[0]?.[1] ?? null
}
