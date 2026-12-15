import { fetchLaunchBoard } from '@/features/memes/data-access/coingecko-memes'
import { getCachedBoard, setCachedBoard } from '@/features/memes/data-access/meme-store'
import { createSnapshotTaskHandler, defineSnapshotWidget } from '@/lib/snapshot-widget'

import { LAUNCH_BOARD_WIDGET_NAME, LaunchBoardWidget } from './launch-board-widget'

export const launchBoardWidget = defineSnapshotWidget({
  name: LAUNCH_BOARD_WIDGET_NAME,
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

export const launchBoardTaskHandler = createSnapshotTaskHandler(launchBoardWidget)
