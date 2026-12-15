import { useEffect } from 'react'
import { AppState } from 'react-native'

import { syncWatchFromCache } from '@/features/alerts/data-access/watch-store'
import { refreshPlacedFollowWidgets } from '@/features/follow/widget/follow-task-handler'
import { priceAlertWidget } from '@/features/alerts/widget/price-alert-task-handler'
import { frontPageWidget } from '@/features/news/widget/front-page-task-handler'
import { launchBoardWidget } from '@/features/memes/widget/launch-board-task-handler'
import { trendingWidget } from '@/features/memes/widget/trending-task-handler'
import { winnersWidget } from '@/features/memes/widget/winners-task-handler'
import { refreshPlacedPortfolioWidgets } from '@/features/portfolio/widget/widget-task-handler'
import { bigWalletsWidget } from '@/features/whales/widget/big-wallets-task-handler'
import { refreshPlacedSnapshotWidget } from '@/lib/snapshot-widget'

const RETURN_DELAY_MS = 2000

let isRunning = false

async function refreshPlacedWidgets(delayMs = 0) {
  if (isRunning) {
    return
  }
  isRunning = true
  try {
    await new Promise((resolve) => setTimeout(resolve, delayMs))
    await Promise.allSettled([
      refreshPlacedSnapshotWidget(frontPageWidget),
      refreshPlacedSnapshotWidget(launchBoardWidget),
      refreshPlacedSnapshotWidget(trendingWidget),
      refreshPlacedSnapshotWidget(winnersWidget),
      refreshPlacedSnapshotWidget(bigWalletsWidget),
      refreshPlacedSnapshotWidget(priceAlertWidget),
      refreshPlacedPortfolioWidgets(),
      refreshPlacedFollowWidgets(),
    ])
    // Runs after the portfolio refresh so it sends the freshest held coins. Throttled inside.
    await syncWatchFromCache()
  } finally {
    isRunning = false
  }
}

export function useRefreshWidgetsOnOpen() {
  useEffect(() => {
    void refreshPlacedWidgets()
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void refreshPlacedWidgets(RETURN_DELAY_MS)
      }
    })
    return () => subscription.remove()
  }, [])
}
