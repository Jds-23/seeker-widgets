import { fetchWinners } from '@/features/memes/data-access/coingecko-memes'
import { getCachedWinners, setCachedWinners } from '@/features/memes/data-access/meme-store'
import { createSnapshotTaskHandler, defineSnapshotWidget } from '@/lib/snapshot-widget'

import { WINNERS_WIDGET_NAME, WinnersWidget } from './winners-widget'

export const winnersWidget = defineSnapshotWidget({
  name: WINNERS_WIDGET_NAME,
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

export const winnersTaskHandler = createSnapshotTaskHandler(winnersWidget)
