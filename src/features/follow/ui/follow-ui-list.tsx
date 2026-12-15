import Ionicons from '@expo/vector-icons/Ionicons'
import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'

import { Text } from '@/components/ui/text'
import type { PortfolioSnapshot } from '@/features/portfolio/data-access/coingecko-portfolio'
import { useFollowedWallets } from '@/features/portfolio/data-access/portfolio-store'
import { formatUsd } from '@/features/portfolio/util/format-portfolio'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { COLORS } from '@/lib/look'

type FollowedRow = { address: string; label: string | null; snapshot: PortfolioSnapshot | null }

function newer(a: PortfolioSnapshot | null, b: PortfolioSnapshot | null) {
  return a && (!b || a.updatedAt > b.updatedAt) ? a : b
}

export function FollowUiList() {
  const followed = useFollowedWallets()
  const rows = new Map<string, FollowedRow>()
  for (const { snapshot, wallet } of followed) {
    const seen = rows.get(wallet.address)
    rows.set(wallet.address, {
      address: wallet.address,
      label: seen?.label ?? wallet.label,
      snapshot: newer(seen?.snapshot ?? null, snapshot),
    })
  }

  if (rows.size === 0) {
    return null
  }

  return (
    <View className="gap-2">
      <Text className="font-display text-[25px] leading-8" role="heading">
        Following
      </Text>
      <View>
        {[...rows.values()].map(({ address, label, snapshot }) => (
          <Link asChild href={{ params: { address }, pathname: '/follow/[address]' }} key={address}>
            <Pressable
              className="min-h-14 flex-row items-center gap-3 border-t border-border px-1 py-1.5 active:bg-accent"
              role="button"
            >
              <Ionicons color={COLORS.wallet.ink} name="eye-outline" size={18} />
              <Text className="flex-1 font-strong" numberOfLines={1}>
                {label ?? ellipsify(address, 4)}
              </Text>
              <Text className="font-strong">{snapshot ? formatUsd(snapshot.totalUsd) : '—'}</Text>
            </Pressable>
          </Link>
        ))}
      </View>
    </View>
  )
}
