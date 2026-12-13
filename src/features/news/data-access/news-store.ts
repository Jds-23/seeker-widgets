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

function storyKey(widgetId: number) {
  return `story:${widgetId}`
}

/**
 * How many times Next was tapped on this widget since `news` was fetched. Fresh news starts again at 0, so
 * a refresh always brings back the lead story.
 */
export function getStoryIndex(widgetId: number, news: Snapshot<SolanaNews>): number {
  const [updatedAt, index] = (storage.getString(storyKey(widgetId)) ?? '').split(':').map(Number)
  return updatedAt === news.updatedAt && index < news.data.stories.length ? index : 0
}

/** Moves this widget to its next story, going back to the first after the last. */
export function showNextStory(widgetId: number, news: Snapshot<SolanaNews>) {
  const index = (getStoryIndex(widgetId, news) + 1) % Math.max(1, news.data.stories.length)
  storage.set(storyKey(widgetId), `${news.updatedAt}:${index}`)
}

export function removeStoryIndex(widgetId: number) {
  storage.remove(storyKey(widgetId))
}
