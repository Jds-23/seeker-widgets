import { isYoungCoin } from '@/features/memes/util/format-meme'
import { coingeckoGet } from '@/lib/coingecko'
import { refreshLogos } from '@/lib/logos'

import { getCachedSafety, setCachedSafety } from './meme-store'

const TRENDING_CANDIDATES = 8
const TRENDING_ROWS = 4
const WINNER_ROWS = 3
const BOARD_GRADUATED_ROWS = 8
const BOARD_IN_PROGRESS_ROWS = 4
const WATCHED_COINS = 10
const WINNER_MIN_VOLUME_USD = 50_000

export interface TrendingRow {
  change24hPct: number | null
  isYoung: boolean
  mint: string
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
  symbol: string
}

export interface WinnerRow {
  change24hPct: number
  id: string
  symbol: string
}

export interface WatchedCoin {
  imageUrl: string | null
  isYoung: boolean
  liquidityUsd: number
  mint: string
  symbol: string
}

export interface TokenSafety {
  /** True when someone can still mint more supply or freeze holders' accounts. */
  hasAuthority: boolean
}

interface PoolsResponse {
  data: {
    attributes: {
      name: string
      pool_created_at: string
      price_change_percentage: { h24: string | null }
      reserve_in_usd: string | null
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
      total_reserve_in_usd: string | null
    }
  }[]
}

interface TokenInfoResponse {
  data: {
    attributes: {
      freeze_authority: string | null
      mint_authority: string | null
    }
  }
}

interface MarketsResponseItem {
  id: string
  image: string | null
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
  symbol: string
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
        symbol: tokens.get(tokenId)?.symbol || attributes.name.split(' / ')[0],
      },
    ]
  })
}

async function fetchTokens(pools: Pool[]) {
  if (pools.length === 0) {
    return new Map<string, TokenAttributes>()
  }
  const response = await coingeckoGet<TokensResponse>(
    `/onchain/networks/solana/tokens/multi/${pools.map((pool) => pool.mint).join(',')}`,
  )
  return new Map(response.data.map(({ attributes }) => [attributes.address, attributes]))
}

type TokenAttributes = TokensResponse['data'][number]['attributes']

function graduationPctOf(token: TokenAttributes | undefined) {
  const details = token?.launchpad_details
  return details?.completed ? 100 : (details?.graduation_percentage ?? null)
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
async function fetchTrendingCandidates() {
  const pools = await fetchPools(
    'checks=good_gt_score&reserve_in_usd_min=25000&h24_volume_usd_min=50000&sort=h24_trending',
  )
  const tokens = await fetchTokens(pools)
  const candidates = pools.filter((pool) => tokens.get(pool.mint)?.launchpad_details).slice(0, TRENDING_CANDIDATES)
  const safety = await Promise.all(candidates.map((pool) => fetchSafety(pool.mint)))

  return candidates
    .filter((_, index) => !safety[index]?.hasAuthority)
    .map((pool) => ({ pool, token: tokens.get(pool.mint) }))
}

export async function fetchTrending(): Promise<TrendingRow[]> {
  const picked = (await fetchTrendingCandidates()).slice(0, TRENDING_ROWS)
  await refreshLogos(
    'trending',
    picked.map(({ pool }) => ({ id: pool.mint, imageUrl: pool.imageUrl })),
  )

  return picked.map(({ pool, token }) => ({
    change24hPct: pool.change24hPct,
    isYoung: isYoungCoin(graduationPctOf(token), pool.createdAt, Date.now()),
    mint: pool.mint,
    symbol: pool.symbol,
  }))
}

/** Newest pools with some liquidity and volume, and the pump.fun ones that haven't graduated yet. */
function fetchLaunchPools() {
  const filter = 'reserve_in_usd_min=5000&h24_volume_usd_min=10000&pool_created_hour_max=24&sort=pool_created_at_desc'
  return Promise.all([fetchPools(filter), fetchPools(`dexes=pump-fun&${filter}`)])
}

/** Launchpad tokens for the Launch Board: just graduated, plus the ones closest to graduating. */
async function fetchBoardCandidates() {
  const [pools, curvePools] = await fetchLaunchPools()
  const curveMints = new Set(curvePools.map((pool) => pool.mint))
  // The multi-token endpoint takes 30 addresses.
  const candidates = [...curvePools.slice(0, 10), ...pools.filter((pool) => !curveMints.has(pool.mint))].slice(0, 30)
  const tokens = await fetchTokens(candidates)

  const progress = candidates.flatMap((pool) => {
    const token = tokens.get(pool.mint)
    const graduationPct = graduationPctOf(token)
    return graduationPct === null ? [] : [{ graduationPct, pool, token }]
  })
  return [
    ...progress.filter((entry) => entry.graduationPct >= 100).slice(0, BOARD_GRADUATED_ROWS),
    ...progress
      .filter((entry) => entry.graduationPct < 100)
      .sort((a, b) => b.graduationPct - a.graduationPct)
      .slice(0, BOARD_IN_PROGRESS_ROWS),
  ]
}

export async function fetchLaunchBoard(): Promise<Omit<BoardRow, 'logo'>[]> {
  const picked = await fetchBoardCandidates()
  await refreshLogos(
    'board',
    picked.map(({ pool }) => ({ id: pool.mint, imageUrl: pool.imageUrl })),
  )

  return picked.map(({ graduationPct, pool }) => ({
    createdAt: pool.createdAt,
    graduationPct,
    liquidityUsd: pool.liquidityUsd,
    mint: pool.mint,
    symbol: pool.symbol,
  }))
}

export async function fetchWatchedCoins(): Promise<WatchedCoin[]> {
  const candidates = await Promise.all([fetchTrendingCandidates(), fetchBoardCandidates()])
  const [trending, launches] = candidates.map((entries) =>
    entries.flatMap(({ pool, token }) => {
      const liquidityUsd = Number(token?.total_reserve_in_usd ?? 0)
      return liquidityUsd > 0 ? [{ liquidityUsd, pool, token }] : []
    }),
  )
  const half = WATCHED_COINS / 2
  const ordered = [
    ...trending.slice(0, half),
    ...launches.slice(0, half),
    ...trending.slice(half),
    ...launches.slice(half),
  ]
  const unique = [...new Map(ordered.map((entry) => [entry.pool.mint, entry])).values()]

  return unique.slice(0, WATCHED_COINS).map(({ liquidityUsd, pool, token }) => ({
    imageUrl: pool.imageUrl,
    isYoung: isYoungCoin(graduationPctOf(token), pool.createdAt, Date.now()),
    liquidityUsd,
    mint: pool.mint,
    symbol: pool.symbol,
  }))
}

/**
 * Biggest 24h gains among the 250 largest Solana meme coins. Ranked here because CoinGecko's own
 * gainers/losers endpoint can't be limited to memes.
 */
export async function fetchWinners(): Promise<WinnerRow[]> {
  const coins = await coingeckoGet<MarketsResponseItem[]>(
    '/coins/markets?vs_currency=usd&category=solana-meme-coins&per_page=250',
  )
  const winners = coins
    .flatMap(({ id, image, price_change_percentage_24h: change24hPct, symbol, total_volume }) =>
      change24hPct === null || change24hPct <= 0 || (total_volume ?? 0) < WINNER_MIN_VOLUME_USD
        ? []
        : [{ change24hPct, id, image, symbol: symbol.toUpperCase() }],
    )
    .sort((a, b) => b.change24hPct - a.change24hPct)
    .slice(0, WINNER_ROWS)
  await refreshLogos(
    'winners',
    winners.map(({ id, image }) => ({ id, imageUrl: image })),
  )

  return winners.map(({ change24hPct, id, symbol }) => ({ change24hPct, id, symbol }))
}
