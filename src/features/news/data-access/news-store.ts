import { createMMKV } from 'react-native-mmkv'

import type { Snapshot } from '@/lib/snapshot-widget'

import type { SolanaNews } from './coingecko-news'

// Separate storage so the widget's headless task can read it without loading the app's providers.
const storage = createMMKV({ id: 'news-widget' })
const NEWS_KEY = 'solana-news'

export function getCachedNews(): Snapshot<SolanaNews> | null {
  const raw = storage.getString(NEWS_KEY)
  if (!raw) {
    return null
  }
  try {
    return JSON.parse(raw) as Snapshot<SolanaNews>
  } catch {
    return null
  }
}

export function setCachedNews(data: SolanaNews) {
  storage.set(NEWS_KEY, JSON.stringify({ data, updatedAt: Date.now() }))
}
