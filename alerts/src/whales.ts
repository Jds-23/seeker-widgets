const API_URL = 'https://pro-api.coingecko.com/api/v3/onchain'
const MIN_TRADE_USD = 500
const LIQUIDITY_SHARE = 0.01
const MAX_PROFIT_CHECKS = 3
const MAX_HUMAN_TOKENS = 1000
const MAX_HUMAN_PROFIT_USD = 10_000_000

export interface TokenInfo {
  liquidityUsd: number
  priceUsd: number
  symbol: string
}

interface TokensResponse {
  data?: {
    attributes?: { address?: string; price_usd?: string | null; symbol?: string; total_reserve_in_usd?: string | null }
  }[]
}

interface TradesResponse {
  data?: {
    attributes?: { block_timestamp?: string; kind?: string; tx_from_address?: string; volume_in_usd?: string }
  }[]
}

interface PnlResponse {
  data?: { attributes?: { total_realized_pnl_usd?: string; total_tokens?: number; total_unrealized_pnl_usd?: string } }
}

export async function coingeckoGet<T>(path: string, apiKey: string): Promise<T | null> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { accept: 'application/json', 'x-cg-pro-api-key': apiKey },
    redirect: 'manual',
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) {
    console.error(`CoinGecko answered ${response.status}`)
    await response.body?.cancel()
    return null
  }
  return response.json<T>()
}

export async function fetchTokens(mints: string[], apiKey: string) {
  const tokens = new Map<string, TokenInfo>()
  const body = await coingeckoGet<TokensResponse>(`/networks/solana/tokens/multi/${mints.join(',')}`, apiKey)
  for (const { attributes } of body?.data ?? []) {
    if (attributes?.address) {
      tokens.set(attributes.address, {
        liquidityUsd: Number(attributes.total_reserve_in_usd) || 0,
        priceUsd: Number(attributes.price_usd) || 0,
        symbol: attributes.symbol ?? '',
      })
    }
  }
  return tokens
}

async function isBot(address: string, apiKey: string) {
  try {
    const body = await coingeckoGet<PnlResponse>(`/wallets/${address}/pnl?networks=solana&per_page=1`, apiKey)
    const attributes = body?.data?.attributes
    if (!attributes) {
      return false
    }
    const profitUsd = Number(attributes.total_realized_pnl_usd) + Number(attributes.total_unrealized_pnl_usd)
    return (attributes.total_tokens ?? 0) > MAX_HUMAN_TOKENS || Math.abs(profitUsd) > MAX_HUMAN_PROFIT_USD
  } catch {
    return false
  }
}

export async function findWhaleBuy(mint: string, liquidityUsd: number, since: number, apiKey: string) {
  const thresholdUsd = Math.max(MIN_TRADE_USD, Math.ceil(liquidityUsd * LIQUIDITY_SHARE))
  const body = await coingeckoGet<TradesResponse>(
    `/networks/solana/tokens/${mint}/trades?trade_volume_in_usd_greater_than=${thresholdUsd}`,
    apiKey,
  )
  const bought = new Map<string, number>()
  for (const { attributes } of body?.data ?? []) {
    const at = Date.parse(attributes?.block_timestamp ?? '')
    const usd = Number(attributes?.volume_in_usd)
    const wallet = attributes?.tx_from_address
    if (attributes?.kind === 'buy' && wallet && at > since && Number.isFinite(usd) && usd >= thresholdUsd) {
      bought.set(wallet, (bought.get(wallet) ?? 0) + usd)
    }
  }
  const buyers = [...bought].sort((a, b) => b[1] - a[1]).slice(0, MAX_PROFIT_CHECKS)
  for (const [wallet, usd] of buyers) {
    if (!(await isBot(wallet, apiKey))) {
      return usd
    }
  }
  return null
}
