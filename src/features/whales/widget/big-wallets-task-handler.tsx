import { fetchBigWallets } from '@/features/whales/data-access/coingecko-whales'
import { getCachedBigWallets, setCachedBigWallets } from '@/features/whales/data-access/whale-store'
import { createSnapshotTaskHandler } from '@/lib/snapshot-widget'

import { BigWalletsWidget } from './big-wallets-widget'

export const bigWalletsTaskHandler = createSnapshotTaskHandler({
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
