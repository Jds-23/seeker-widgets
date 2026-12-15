import { fetchTrending } from '@/features/memes/data-access/coingecko-memes'
import { getCachedTrending, setCachedTrending } from '@/features/memes/data-access/meme-store'
import { createSnapshotTaskHandler, defineSnapshotWidget } from '@/lib/snapshot-widget'

import { TRENDING_WIDGET_NAME, TrendingWidget } from './trending-widget'

export const trendingWidget = defineSnapshotWidget({
  name: TRENDING_WIDGET_NAME,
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

export const trendingTaskHandler = createSnapshotTaskHandler(trendingWidget)
