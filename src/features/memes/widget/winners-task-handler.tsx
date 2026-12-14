import { fetchWinners } from '@/features/memes/data-access/coingecko-memes'
import { getCachedWinners, setCachedWinners } from '@/features/memes/data-access/meme-store'
import { createSnapshotTaskHandler } from '@/lib/snapshot-widget'

import { WinnersWidget } from './winners-widget'

export const winnersTaskHandler = createSnapshotTaskHandler({
  read: getCachedWinners,
  refresh: async () => setCachedWinners(await fetchWinners()),
  render: ({ error, info, isRefreshing, snapshot }) => (
    <WinnersWidget
      error={error}
      height={info.height}
      isRefreshing={isRefreshing}
      winners={snapshot}
      width={info.width}
    />
  ),
})
