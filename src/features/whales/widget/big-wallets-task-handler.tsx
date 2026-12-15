import { fetchBigWallets } from '@/features/whales/data-access/coingecko-whales'
import { getCachedBigWallets, setCachedBigWallets } from '@/features/whales/data-access/whale-store'
import { createSnapshotTaskHandler, defineSnapshotWidget } from '@/lib/snapshot-widget'

import { BIG_WALLETS_WIDGET_NAME, BigWalletsWidget } from './big-wallets-widget'

export const bigWalletsWidget = defineSnapshotWidget({
  name: BIG_WALLETS_WIDGET_NAME,
  read: getCachedBigWallets,
  refresh: async () => setCachedBigWallets(await fetchBigWallets()),
  render: ({ error, info, isRefreshing, snapshot }) => (
    <BigWalletsWidget
      bigWallets={snapshot}
      error={error}
      height={info.height}
      isRefreshing={isRefreshing}
      width={info.width}
    />
  ),
})

export const bigWalletsTaskHandler = createSnapshotTaskHandler(bigWalletsWidget)
