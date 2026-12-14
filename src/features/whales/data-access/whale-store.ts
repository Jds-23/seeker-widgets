import { readRows, writeRows } from '@/features/memes/data-access/meme-store'
import type { Snapshot } from '@/lib/snapshot-widget'

import type { BigWalletRow } from './coingecko-whales'

const BIG_WALLETS_KEY = 'big-wallets'

export type BigWalletCoin = BigWalletRow & { logo: string | null }

export function getCachedBigWallets(): Snapshot<BigWalletCoin[]> | null {
  return readRows<BigWalletRow>(BIG_WALLETS_KEY, (row) => row.mint)
}

export function setCachedBigWallets(rows: BigWalletRow[]) {
  writeRows(BIG_WALLETS_KEY, rows)
}
