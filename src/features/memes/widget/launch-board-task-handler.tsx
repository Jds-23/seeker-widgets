import { fetchLaunchBoard } from '@/features/memes/data-access/coingecko-memes'
import { getCachedBoard, setCachedBoard } from '@/features/memes/data-access/meme-store'
import { createSnapshotTaskHandler } from '@/lib/snapshot-widget'

import { LaunchBoardWidget } from './launch-board-widget'

export const launchBoardTaskHandler = createSnapshotTaskHandler({
  read: getCachedBoard,
  refresh: async () => setCachedBoard(await fetchLaunchBoard()),
  render: ({ error, info, isRefreshing, now, snapshot }) => (
    <LaunchBoardWidget
      board={snapshot}
      error={error}
      height={info.height}
      isRefreshing={isRefreshing}
      now={now}
      width={info.width}
    />
  ),
})
