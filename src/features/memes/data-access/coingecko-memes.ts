import { fromByteArray } from 'react-native-quick-base64'

import { coingeckoGet } from '@/lib/coingecko'

import { getCachedLogo, getCachedSafety, setCachedLogos, setCachedSafety } from './meme-store'

const TRENDING_ROWS = 8
const FRESH_ROWS = 8
const GRADUATING_ROWS = 4
const MOVER_ROWS = 5
const BOARD_GRADUATED_ROWS = 8
const BOARD_IN_PROGRESS_ROWS = 4
const LOGO_MAX_BYTES = 300_000
const LOGO_TYPES = ['image/gif', 'image/jpeg', 'image/png', 'image/webp']
const MOVER_MIN_VOLUME_USD = 50_000

export interface TrendingRow {
  change24hPct: number | null
  liquidityUsd: number
  poolAddress: string
  priceUsd: number
  /** GeckoTerminal trust score, 0-100. Null when the safety lookup failed. */
  score: number | null
  symbol: string
  volume24hUsd: number
}

export interface LaunchRow {
  createdAt: number
  /** Bonding-curve progress, 0-100. Null when CoinGecko has no launchpad data for the token. */
  graduationPct: number | null
  liquidityUsd: number
  poolAddress: string
  priceUsd: number
  symbol: string
}

/** A launchpad token on the Launch Board widget. */
export interface BoardRow {
  createdAt: number
  graduationPct: number
  liquidityUsd: number
  /** Logo as a data URI, so the widget can draw offline. Null when the token has none. */
  logo: string | null
  mint: string
  poolAddress: string
  symbol: string
}

export interface MoverRow {
  change24hPct: number
  id: string
  priceUsd: number
  symbol: string
  volume24hUsd: number
}

export interface MemePages {
  movers: { gainers: MoverRow[]; losers: MoverRow[] }
  new: { fresh: LaunchRow[]; graduating: LaunchRow[] }
  trending: TrendingRow[]
}

export interface TokenSafety {
  /** True when someone can still mint more supply or freeze holders' accounts. */
  hasAuthority: boolean
  score: number | null
}

interface PoolsResponse {
  data: {
    attributes: {
      address: string
      base_token_price_usd: string | null
      name: string
      pool_created_at: string
      price_change_percentage: { h24: string | null }
      reserve_in_usd: string | null
      volume_usd: { h24: string | null }
    }
    relationships: { base_token: { data: { id: string } } }
  }[]
  included?: { attributes: { image_url?: string | null; symbol?: string }; id: string; type: string }[]
}

interface TokensResponse {
  data: {
    attributes: {
      address: string
      launchpad_details: { completed: boolean; graduation_percentage: number | null } | null
    }
  }[]
}

interface TokenInfoResponse {
  data: {
    attributes: {
      freeze_authority: string | null
      gt_score: number | null
      mint_authority: string | null
    }
  }
}

interface MarketsResponseItem {
  current_price: number | null
  id: string
  price_change_percentage_24h: number | null
  symbol: string
  total_volume: number | null
}

interface Pool {
  change24hPct: number | null
  createdAt: number
  imageUrl: string | null
  liquidityUsd: number
  mint: string
  poolAddress: string
  priceUsd: number
  symbol: string
  volume24hUsd: number
}

/** Pools matching the filter, keeping only the first pool of each token. */
async function fetchPools(filter: string): Promise<Pool[]> {
  const response = await coingeckoGet<PoolsResponse>(
    `/onchain/pools/megafilter?networks=solana&include=base_token&${filter}`,
  )
  const tokens = new Map(response.included?.map((entry) => [entry.id, entry.attributes]))
  const seen = new Set<string>()

  return response.data.flatMap(({ attributes, relationships }) => {
    const tokenId = relationships.base_token.data.id
    if (seen.has(tokenId)) {
      return []
    }
    seen.add(tokenId)
    const change = attributes.price_change_percentage.h24
    return [
      {
        change24hPct: change === null ? null : Number(change),
        createdAt: Date.parse(attributes.pool_created_at),
        imageUrl: tokens.get(tokenId)?.image_url ?? null,
        liquidityUsd: Number(attributes.reserve_in_usd ?? 0),
        mint: tokenId.replace(/^solana_/, ''),
        poolAddress: attributes.address,
        priceUsd: Number(attributes.base_token_price_usd ?? 0),
        symbol: tokens.get(tokenId)?.symbol || attributes.name.split(' / ')[0],
        volume24hUsd: Number(attributes.volume_usd.h24 ?? 0),
      },
    ]
  })
}

async function fetchLaunchpadDetails(pools: Pool[]) {
  if (pools.length === 0) {
    return new Map<string, TokensResponse['data'][number]['attributes']['launchpad_details']>()
  }
  const response = await coingeckoGet<TokensResponse>(
    `/onchain/networks/solana/tokens/multi/${pools.map((pool) => pool.mint).join(',')}`,
  )
  return new Map(response.data.map(({ attributes }) => [attributes.address, attributes.launchpad_details]))
}

async function fetchSafety(mint: string): Promise<TokenSafety | null> {
  const cached = getCachedSafety(mint)
  if (cached) {
    return cached
  }
  try {
    const { data } = await coingeckoGet<TokenInfoResponse>(`/onchain/networks/solana/tokens/${mint}/info`)
    const safety = {
      // CoinGecko answers "no" when the authority was given up; anything else isn't proven safe.
      hasAuthority: data.attributes.mint_authority !== 'no' || data.attributes.freeze_authority !== 'no',
      score: data.attributes.gt_score,
    }
    setCachedSafety(mint, safety)
    return safety
  } catch {
    return null
  }
}

/**
 * Trending tokens that started on a launchpad, have a trust score of 75+, real liquidity and volume,
 * and no mint or freeze authority. Launchpad origin is what separates memes from SOL, RAY, WETH and so on.
 */
async function fetchTrending(): Promise<TrendingRow[]> {
  const pools = await fetchPools(
    'checks=good_gt_score&reserve_in_usd_min=25000&h24_volume_usd_min=50000&sort=h24_trending',
  )
  const launchpad = await fetchLaunchpadDetails(pools)
  const candidates = pools.filter((pool) => launchpad.get(pool.mint)).slice(0, TRENDING_ROWS)
  const safety = await Promise.all(candidates.map((pool) => fetchSafety(pool.mint)))

  return candidates.flatMap((pool, index) => {
    const result = safety[index]
    if (result?.hasAuthority) {
      return []
    }
    return [
      {
        change24hPct: pool.change24hPct,
        liquidityUsd: pool.liquidityUsd,
        poolAddress: pool.poolAddress,
        priceUsd: pool.priceUsd,
        score: result?.score ?? null,
        symbol: pool.symbol,
        volume24hUsd: pool.volume24hUsd,
      },
    ]
  })
}

/** Newest pools with some liquidity and volume, and the pump.fun ones that haven't graduated yet. */
function fetchLaunchPools() {
  const filter = 'reserve_in_usd_min=5000&h24_volume_usd_min=10000&pool_created_hour_max=24&sort=pool_created_at_desc'
  return Promise.all([fetchPools(filter), fetchPools(`dexes=pump-fun&${filter}`)])
}

async function fetchLogo(pool: Pool): Promise<string | null> {
  const cached = getCachedLogo(pool.mint)
  if (cached || !pool.imageUrl) {
    return cached
  }
  try {
    // The image server refuses Android's default client name (okhttp), so send the app's own.
    const response = await fetch(pool.imageUrl, { headers: { 'User-Agent': 'demo/1.0' } })
    if (!response.ok) {
      return null
    }
    // Only formats Android can decode, and nothing big enough to slow the widget down.
    const type = response.headers.get('content-type')?.split(';')[0] ?? ''
    const bytes = new Uint8Array(await response.arrayBuffer())
    return LOGO_TYPES.includes(type) && bytes.length <= LOGO_MAX_BYTES
      ? `data:${type};base64,${fromByteArray(bytes)}`
      : null
  } catch {
    return null
  }
}

/** Launchpad tokens for the Launch Board: just graduated, plus the ones closest to graduating. */
export async function fetchLaunchBoard(): Promise<BoardRow[]> {
  const [pools, curvePools] = await fetchLaunchPools()
  const curveMints = new Set(curvePools.map((pool) => pool.mint))
  // The multi-token endpoint takes 30 addresses.
  const candidates = [...curvePools.slice(0, 10), ...pools.filter((pool) => !curveMints.has(pool.mint))].slice(0, 30)
  const launchpad = await fetchLaunchpadDetails(candidates)

  const progress = candidates.flatMap((pool) => {
    const details = launchpad.get(pool.mint)
    const graduationPct = details?.completed ? 100 : details?.graduation_percentage
    return graduationPct == null ? [] : [{ graduationPct, pool }]
  })
  const picked = [
    ...progress.filter((entry) => entry.graduationPct >= 100).slice(0, BOARD_GRADUATED_ROWS),
    ...progress
      .filter((entry) => entry.graduationPct < 100)
      .sort((a, b) => b.graduationPct - a.graduationPct)
      .slice(0, BOARD_IN_PROGRESS_ROWS),
  ]
  const logos = await Promise.all(picked.map(({ pool }) => fetchLogo(pool)))
  setCachedLogos(Object.fromEntries(picked.map(({ pool }, index) => [pool.mint, logos[index]])))

  return picked.map(({ graduationPct, pool }, index) => ({
    createdAt: pool.createdAt,
    graduationPct,
    liquidityUsd: pool.liquidityUsd,
    logo: logos[index],
    mint: pool.mint,
    poolAddress: pool.poolAddress,
    symbol: pool.symbol,
  }))
}

async function fetchNew(): Promise<MemePages['new']> {
  const [pools, curvePools] = await fetchLaunchPools()
  const curveMints = new Set(curvePools.map((pool) => pool.mint))
  const fresh = pools.filter((pool) => !curveMints.has(pool.mint)).slice(0, FRESH_ROWS)
  const launchpad = await fetchLaunchpadDetails([...fresh, ...curvePools])

  const toRow = (pool: Pool): LaunchRow => {
    const details = launchpad.get(pool.mint)
    return {
      createdAt: pool.createdAt,
      graduationPct: details?.completed ? 100 : (details?.graduation_percentage ?? null),
      liquidityUsd: pool.liquidityUsd,
      poolAddress: pool.poolAddress,
      priceUsd: pool.priceUsd,
      symbol: pool.symbol,
    }
  }

  return {
    fresh: fresh.map(toRow),
    graduating: curvePools
      .map(toRow)
      .filter((row) => row.graduationPct !== null && row.graduationPct < 100)
      .sort((a, b) => (b.graduationPct ?? 0) - (a.graduationPct ?? 0))
      .slice(0, GRADUATING_ROWS),
  }
}

/**
 * Biggest 24h moves among the 250 largest Solana meme coins. Ranked here because CoinGecko's own
 * gainers/losers endpoint can't be limited to memes.
 */
async function fetchMovers(): Promise<MemePages['movers']> {
  const coins = await coingeckoGet<MarketsResponseItem[]>(
    '/coins/markets?vs_currency=usd&category=solana-meme-coins&per_page=250',
  )
  const rows = coins
    .flatMap((coin): MoverRow[] =>
      coin.price_change_percentage_24h === null ||
      coin.current_price === null ||
      (coin.total_volume ?? 0) < MOVER_MIN_VOLUME_USD
        ? []
        : [
            {
              change24hPct: coin.price_change_percentage_24h,
              id: coin.id,
              priceUsd: coin.current_price,
              symbol: coin.symbol.toUpperCase(),
              volume24hUsd: coin.total_volume ?? 0,
            },
          ],
    )
    .sort((a, b) => b.change24hPct - a.change24hPct)

  return {
    gainers: rows.filter((row) => row.change24hPct > 0).slice(0, MOVER_ROWS),
    losers: rows
      .filter((row) => row.change24hPct < 0)
      .reverse()
      .slice(0, MOVER_ROWS),
  }
}

export const memePageFetchers: { [Page in keyof MemePages]: () => Promise<MemePages[Page]> } = {
  movers: fetchMovers,
  new: fetchNew,
  trending: fetchTrending,
}
