import Ionicons from '@expo/vector-icons/Ionicons'
import { View } from 'react-native'

import { Text } from '@/components/ui/text'
import type { PortfolioSnapshot } from '@/features/portfolio/data-access/coingecko-portfolio'
import { formatChangeToday, formatUsd } from '@/features/portfolio/util/format-portfolio'
import { CHANGE_COLORS, COLORS, MUTED_COLORS } from '@/lib/look'

const { bg, ink } = COLORS.ink

function changeColor(value: number | null) {
  if (value === null || Math.abs(value) < 0.05) {
    return MUTED_COLORS.dark
  }
  return CHANGE_COLORS.dark[value > 0 ? 'up' : 'down']
}

export function FollowUiHeader({ name, snapshot }: { name: string; snapshot: PortfolioSnapshot | undefined }) {
  const change = snapshot?.change24hPct ?? null

  return (
    <View className="gap-3 rounded-3xl p-5" style={{ backgroundColor: bg }}>
      <View className="flex-row items-center gap-2">
        <Ionicons color={ink} name="eye-outline" size={18} />
        <Text className="flex-1 font-strong" numberOfLines={1} role="heading" style={{ color: ink }}>
          {name}
        </Text>
      </View>
      <View>
        <Text
          adjustsFontSizeToFit
          className="font-display text-[46px] leading-[52px]"
          numberOfLines={1}
          style={{ color: ink }}
        >
          {snapshot ? formatUsd(snapshot.totalUsd) : '—'}
        </Text>
        <Text className="font-strong" style={{ color: changeColor(change) }}>
          {change === null ? '— today' : formatChangeToday(change)}
        </Text>
      </View>
    </View>
  )
}
