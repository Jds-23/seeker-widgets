import { StyleSheet, View } from 'react-native'
import { Pie, PolarChart } from 'victory-native'

import { Text } from '@/components/ui/text'
import type { PortfolioSnapshot } from '@/features/portfolio/data-access/coingecko-portfolio'
import { formatUsd } from '@/features/portfolio/util/format-portfolio'

// Distinct hues that hold up in light and dark mode. "Other" is always grey.
const SLICE_COLORS = ['#9945FF', '#14F195', '#208AEF', '#F59E0B', '#EC4899', '#06B6D4']
const OTHER_COLOR = '#9CA3AF'
const MAX_SLICES = SLICE_COLORS.length
const DONUT_SIZE = 128

export function PortfolioAllocationChart({ snapshot }: { snapshot: PortfolioSnapshot }) {
  const holdings = (snapshot.holdings ?? snapshot.top).slice(0, MAX_SLICES)
  const listed = holdings.reduce((sum, holding) => sum + holding.valueUsd, 0)
  const otherUsd = Math.max(snapshot.totalUsd - listed, 0)

  const slices = [
    ...holdings.map((holding, index) => ({
      color: SLICE_COLORS[index],
      label: holding.symbol,
      value: holding.valueUsd,
    })),
    // Hide dust so the donut doesn't get a hairline slice.
    ...(otherUsd > snapshot.totalUsd * 0.005 ? [{ color: OTHER_COLOR, label: 'Other', value: otherUsd }] : []),
  ]

  if (slices.length === 0 || snapshot.totalUsd <= 0) {
    return <Text className="text-sm text-neutral-500 dark:text-neutral-400">No priced holdings</Text>
  }

  return (
    <View className="flex-row items-center gap-3">
      <View style={{ height: DONUT_SIZE, width: DONUT_SIZE }}>
        <PolarChart colorKey="color" data={slices} labelKey="label" valueKey="value">
          <Pie.Chart innerRadius="62%" />
        </PolarChart>
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}
        >
          <Text className="text-xs text-neutral-500 dark:text-neutral-400">{slices.length} assets</Text>
        </View>
      </View>
      <View className="flex-1 gap-2">
        {slices.map((slice, index) => (
          <View className="flex-row items-center gap-2" key={`${slice.label}-${index}`}>
            <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: slice.color }} />
            <Text className="flex-1 font-semibold text-neutral-900 dark:text-white" numberOfLines={1}>
              {slice.label}
            </Text>
            <Text className="w-12 text-right text-sm text-neutral-500 dark:text-neutral-400">
              {((slice.value / snapshot.totalUsd) * 100).toFixed(1)}%
            </Text>
            <Text className="w-[72px] text-right text-sm text-neutral-900 dark:text-white" numberOfLines={1}>
              {formatUsd(slice.value)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  )
}
