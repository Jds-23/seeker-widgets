import { fetchTrending } from '@/features/memes/data-access/coingecko-memes'
import { getCachedTrending, setCachedTrending } from '@/features/memes/data-access/meme-store'
import { createSnapshotTaskHandler } from '@/lib/snapshot-widget'

import { TrendingWidget } from './trending-widget'

export const trendingTaskHandler = createSnapshotTaskHandler({
  read: getCachedTrending,
  refresh: async () => setCachedTrending(await fetchTrending()),
  render: ({ error, info, isRefreshing, snapshot }) => (
    <TrendingWidget
      error={error}
      height={info.height}
      isRefreshing={isRefreshing}
      trending={snapshot}
      width={info.width}
    />
  ),
})
