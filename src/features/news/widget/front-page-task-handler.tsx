import { fetchSolanaNews } from '@/features/news/data-access/coingecko-news'
import { getCachedNews, setCachedNews } from '@/features/news/data-access/news-store'
import { createSnapshotTaskHandler } from '@/lib/snapshot-widget'

import { FrontPageWidget } from './front-page-widget'

export const frontPageTaskHandler = createSnapshotTaskHandler({
  read: getCachedNews,
  refresh: async () => setCachedNews(await fetchSolanaNews()),
  render: ({ error, info, isRefreshing, now, snapshot }) => (
    <FrontPageWidget
      error={error}
      height={info.height}
      isRefreshing={isRefreshing}
      news={snapshot}
      now={now}
      width={info.width}
    />
  ),
})
