import { isAddress } from '@solana/kit'

import {
  fetchTokenCloses,
  type ValuePoint,
  WRAPPED_SOL_MINT,
} from '@/features/portfolio/data-access/coingecko-portfolio'
import { CHART_RANGES, type ChartRange } from '@/features/portfolio/data-access/portfolio-store'
import { coingeckoGet } from '@/lib/coingecko'

const SOL_CHART_DAYS: Record<ChartRange, number> = { '1D': 1, '7D': 7, '30D': 30 }

export interface Coin {
  change24hPct: number | null
  decimals: number | null
  graduationPct: number | null
  liquidityUsd: number | null
  logoUrl: string | null
  mint: string
  poolCreatedAt: number | null
  priceUsd: number | null
  symbol: string
  volume24hUsd: number | null
}

export interface CoinSafety {
  canFreeze: boolean | null
  canMint: boolean | null
  score: number | null
  top10Pct: number | null
}

interface TokenResponse {
  data: {
    attributes: {
      address: string
      decimals: number | null
      image_url: string | null
      launchpad_details?: { completed: boolean; graduation_percentage: number | null } | null
      price_usd: string | null
      symbol: string
      total_reserve_in_usd: string | null
      volume_usd: { h24: string | null } | null
    }
  }[]
  included?: {
    attributes: { pool_created_at: string | null; price_change_percentage: { h24: string | null } | null }
    relationships: { base_token: { data: { id: string } } }
  }[]
}

interface InfoResponse {
  data: {
    attributes: {
      freeze_authority: string | null
      gt_score: number | null
      holders: { distribution_percentage: { top_10: string | null } | null } | null
      mint_authority: string | null
    }
  }
}

function toNullableNumber(value: string | number | null | undefined) {
  const parsed = Number(value ?? Number.NaN)
  return Number.isFinite(parsed) ? parsed : null
}

function hasAuthority(value: string | null | undefined) {
  if (!value || value === 'unknown') {
    return null
  }
  return value !== 'no'
}

export async function resolveMint(mintOrId: string): Promise<string | null> {
  if (isAddress(mintOrId)) {
    return mintOrId
  }
  if (mintOrId === 'solana') {
    return WRAPPED_SOL_MINT
  }
  const { platforms } = await coingeckoGet<{ platforms?: Record<string, string> }>(
    `/coins/${encodeURIComponent(mintOrId)}`,
  )
  return platforms?.solana || null
}

export async function fetchCoin(mint: string): Promise<Coin | null> {
  const { data, included } = await coingeckoGet<TokenResponse>(
    `/onchain/networks/solana/tokens/multi/${mint}?include=top_pools`,
  )
  const attributes = data[0]?.attributes
  if (!attributes) {
    return null
  }
  const pool = included?.find(({ relationships }) => relationships.base_token.data.id === `solana_${mint}`)?.attributes
  const launchpad = attributes.launchpad_details

  return {
    change24hPct: toNullableNumber(pool?.price_change_percentage?.h24),
    decimals: attributes.decimals ?? null,
    graduationPct: launchpad?.completed ? 100 : toNullableNumber(launchpad?.graduation_percentage),
    liquidityUsd: toNullableNumber(attributes.total_reserve_in_usd),
    logoUrl: attributes.image_url?.startsWith('https://') ? attributes.image_url : null,
    mint,
    poolCreatedAt: pool?.pool_created_at ? Date.parse(pool.pool_created_at) : null,
    priceUsd: toNullableNumber(attributes.price_usd),
    symbol: attributes.symbol,
    volume24hUsd: toNullableNumber(attributes.volume_usd?.h24),
  }
}

export async function fetchCoinSafety(mint: string): Promise<CoinSafety> {
  const { data } = await coingeckoGet<InfoResponse>(`/onchain/networks/solana/tokens/${mint}/info`)
  const { freeze_authority, gt_score, holders, mint_authority } = data.attributes
  return {
    canFreeze: hasAuthority(freeze_authority),
    canMint: hasAuthority(mint_authority),
    score: toNullableNumber(gt_score),
    top10Pct: toNullableNumber(holders?.distribution_percentage?.top_10),
  }
}

export async function fetchCoinChart(mint: string, range: ChartRange): Promise<ValuePoint[]> {
  if (mint === WRAPPED_SOL_MINT) {
    const { prices } = await coingeckoGet<{ prices: [number, number][] }>(
      `/coins/solana/market_chart?vs_currency=usd&days=${SOL_CHART_DAYS[range]}`,
    )
    return prices.map(([t, v]) => ({ t, v }))
  }
  const closes = await fetchTokenCloses(mint, CHART_RANGES[range])
  return closes.map(([t, v]) => ({ t, v }))
}
