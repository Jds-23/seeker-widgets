import { coingeckoGet } from '@/lib/coingecko'

import { type Article, cleanHeadline, selectStories } from '../util/select-stories'

const HOUR_MS = 60 * 60 * 1000
const MAX_STORIES = 6

export interface NewsStory {
  headline: string
  /** SOL's move in the hour after the story, in %. Null when it's less than an hour old. */
  hourPct: number | null
  postedAt: number
  /** SOL's move from the story until the last price, in %. */
  sincePct: number
  source: string
  url: string
}

export interface SolanaNews {
  /** SOL in USD over the last 24 hours, about every 5 minutes, as [time ms, price]. */
  prices: [number, number][]
  /** Newest first. Only stories from the same 24 hours. */
  stories: NewsStory[]
}

function priceAt(prices: SolanaNews['prices'], time: number) {
  return prices.reduce((best, point) => (Math.abs(point[0] - time) < Math.abs(best[0] - time) ? point : best))[1]
}

function percentChange(from: number, to: number) {
  return (to / from - 1) * 100
}

/** Recent Solana stories and how SOL moved after each. CoinGecko has both parts but doesn't link them. */
export async function fetchSolanaNews(): Promise<SolanaNews> {
  const [firstPage, secondPage, chart] = await Promise.all([
    coingeckoGet<Article[]>('/news?coin_id=solana&type=news&per_page=20'),
    coingeckoGet<Article[]>('/news?coin_id=solana&type=news&per_page=20&page=2'),
    coingeckoGet<{ prices: [number, number][] }>('/coins/solana/market_chart?vs_currency=usd&days=1'),
  ])
  const { prices } = chart
  if (prices.length < 2) {
    throw new Error('CoinGecko returned no SOL prices')
  }
  const [firstTime] = prices[0]
  const [lastTime, lastPrice] = prices[prices.length - 1]

  const stories = selectStories([...firstPage, ...secondPage])
    .map((article) => ({ article, postedAt: Date.parse(article.posted_at) }))
    .filter(({ postedAt }) => postedAt >= firstTime)
    .slice(0, MAX_STORIES)
    .map(({ article, postedAt }): NewsStory => {
      const price = priceAt(prices, postedAt)
      return {
        headline: cleanHeadline(article.title),
        hourPct: postedAt + HOUR_MS <= lastTime ? percentChange(price, priceAt(prices, postedAt + HOUR_MS)) : null,
        postedAt,
        sincePct: percentChange(price, lastPrice),
        source: article.source_name,
        url: article.url,
      }
    })

  return { prices, stories }
}
