import { getMarketCapUsd } from '@/features/coin/data-access/coingecko-coin'
import { CASH_MINTS } from '@/features/search/util/parse-query'
import { coingeckoGet } from '@/lib/coingecko'

const MAX_RESULTS = 8

export interface SearchResult {
  liquidityUsd: number | null
  logoUrl: string | null
  marketCapUsd: number | null
  mint: string
  symbol: string
}

interface PoolsResponse {
  data: {
    attributes: { address: string }
    relationships: { base_token: { data: { id: string } }; quote_token: { data: { id: string } } }
  }[]
  included?: { attributes: { address: string; symbol: string | null }; id: string }[]
}

interface TokensResponse {
  data: {
    attributes: {
      address: string
      fdv_usd: string | null
      image_url: string | null
      market_cap_usd: string | null
      total_reserve_in_usd: string | null
    }
  }[]
}

function toNullableNumber(value: string | null | undefined) {
  const parsed = Number(value ?? Number.NaN)
  return Number.isFinite(parsed) ? parsed : null
}

async function searchPools(query: string) {
  const { data, included } = await coingeckoGet<PoolsResponse>(
    `/onchain/search/pools?query=${encodeURIComponent(query)}&network=solana&include=base_token,quote_token`,
  )
  const tokens = new Map(included?.map(({ attributes, id }) => [id, attributes]))

  return data.map(({ attributes, relationships }) => ({
    address: attributes.address,
    base: tokens.get(relationships.base_token.data.id),
    quote: tokens.get(relationships.quote_token.data.id),
  }))
}

export async function findMintByPool(address: string): Promise<string | null> {
  const wanted = address.toLowerCase()
  for (const pool of await searchPools(address)) {
    const base = pool.base?.address
    const quote = pool.quote?.address
    if (pool.address.toLowerCase() === wanted) {
      return (base && CASH_MINTS.has(base) && quote && !CASH_MINTS.has(quote) ? quote : base) ?? null
    }
    const mint = [base, quote].find((token) => token?.toLowerCase() === wanted)
    if (mint) {
      return mint
    }
  }
  return null
}

export async function searchCoins(name: string): Promise<SearchResult[]> {
  const symbols = new Map<string, string>()
  for (const { base } of await searchPools(name)) {
    if (base) {
      symbols.set(base.address, base.symbol || '?')
    }
  }
  if (symbols.size === 0) {
    return []
  }

  const { data } = await coingeckoGet<TokensResponse>(
    `/onchain/networks/solana/tokens/multi/${[...symbols.keys()].join(',')}`,
  )
  const tokens = new Map(data.map(({ attributes }) => [attributes.address, attributes]))

  return [...symbols]
    .map(([mint, symbol]) => {
      const token = tokens.get(mint)
      return {
        isExact: symbol.replace(/^\$/, '').toLowerCase() === name,
        liquidityUsd: toNullableNumber(token?.total_reserve_in_usd),
        logoUrl: token?.image_url?.startsWith('https://') ? token.image_url : null,
        marketCapUsd: getMarketCapUsd(mint, token),
        mint,
        symbol,
      }
    })
    .sort((a, b) => Number(b.isExact) - Number(a.isExact) || (b.liquidityUsd ?? 0) - (a.liquidityUsd ?? 0))
    .slice(0, MAX_RESULTS)
}
