import { useState } from 'react'
import { ActivityIndicator, Pressable, View } from 'react-native'
import { useAnimatedReaction } from 'react-native-reanimated'
import { Circle } from 'react-native-skia'
import { CartesianChart, Line, useChartPressState } from 'victory-native'
import { scheduleOnRN } from 'react-native-worklets'

import { Text } from '@/components/ui/text'
import type { CoinChartRange } from '@/features/coin/data-access/coingecko-coin'
import { useCoinChart } from '@/features/coin/data-access/use-coin'
import { formatPrice } from '@/features/memes/util/format-meme'
import { formatPointTime } from '@/features/portfolio/ui/portfolio-value-chart'
import { formatPct } from '@/features/portfolio/util/format-portfolio'
import { cn } from '@/lib/utils'

const CHART_HEIGHT = 140
const HOUR_MS = 60 * 60 * 1000
const RANGES: CoinChartRange[] = ['1H', '1D', '7D', '30D']
const RANGE_LABELS: Record<CoinChartRange, string> = {
  '1H': 'Last hour',
  '1D': 'Last 24 hours',
  '7D': 'Last 7 days',
  '30D': 'Last 30 days',
}

function rangesForAge(ageMs: number | null): CoinChartRange[] {
  if (ageMs === null || ageMs >= 24 * HOUR_MS) {
    return RANGES
  }
  return ageMs < HOUR_MS ? ['1H'] : ['1H', '1D']
}

export function CoinUiChart({ ageMs, ink, mint }: { ageMs: number | null; ink: string; mint: string }) {
  const [selected, setSelected] = useState<CoinChartRange>('1D')
  const ranges = rangesForAge(ageMs)
  const range = ranges.includes(selected) ? selected : ranges[ranges.length - 1]
  const isNew = ranges !== RANGES
  const { data: points = [], error, isLoading } = useCoinChart(mint, range, { isNew })
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const { state } = useChartPressState({ x: 0, y: { v: 0 } })

  useAnimatedReaction(
    () => (state.isActive.value ? state.matchedIndex.value : -1),
    (index, previous) => {
      if (index !== previous) {
        scheduleOnRN(setActiveIndex, index >= 0 ? index : null)
      }
    },
  )

  const first = points[0]
  const last = points.at(-1)
  const active = activeIndex === null ? undefined : points[activeIndex]
  const changePct = first && last && first.v > 0 ? (last.v / first.v - 1) * 100 : null

  const isMinutesOld = ranges.length === 1
  const label = isMinutesOld
    ? 'Since launch, minute by minute'
    : range === '1D'
      ? isNew
        ? 'Since launch'
        : RANGE_LABELS[range]
      : `${RANGE_LABELS[range]} · ${formatPct(changePct)}`

  return (
    <View className="gap-2">
      <View style={{ height: CHART_HEIGHT }}>
        {points.length >= 2 ? (
          <CartesianChart
            chartPressState={state}
            data={points.map(({ t, v }) => ({ t, v }))}
            domainPadding={{ bottom: 12, left: 4, right: 8, top: 12 }}
            frame={{ lineWidth: 0 }}
            xAxis={{ lineWidth: 0, tickCount: 0 }}
            xKey="t"
            yAxis={[{ lineWidth: 0, tickCount: 0 }]}
            yKeys={['v']}
          >
            {({ points: chartPoints }) => {
              const end = chartPoints.v.at(-1)
              return (
                <>
                  <Line color={ink} curveType="monotoneX" points={chartPoints.v} strokeWidth={3.5} />
                  {active ? (
                    <Circle color={ink} cx={state.x.position} cy={state.y.v.position} r={6} />
                  ) : end && typeof end.y === 'number' ? (
                    <Circle color={ink} cx={end.x} cy={end.y} r={6} />
                  ) : null}
                </>
              )
            }}
          </CartesianChart>
        ) : (
          <View className="flex-1 items-center justify-center gap-2">
            {isLoading ? <ActivityIndicator color={ink} /> : null}
            <Text className="text-center text-sm">
              {isLoading
                ? 'Loading price history…'
                : error
                  ? 'Price history unavailable right now.'
                  : 'Not enough price history yet.'}
            </Text>
          </View>
        )}
      </View>

      {points.length >= 2 ? (
        <Text className="text-sm">
          {active ? `${formatPrice(active.v)} · ${formatPointTime(active.t, range === '1H' ? '1D' : range)}` : label}
        </Text>
      ) : null}

      {isMinutesOld ? null : (
        <View className="flex-row gap-1">
          {ranges.map((item) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: item === range }}
              className={cn(
                'min-h-11 min-w-11 items-center justify-center rounded-full px-3 py-1',
                item === range && 'bg-secondary',
              )}
              key={item}
              onPress={() => setSelected(item)}
            >
              <Text className="font-strong text-sm">{item}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  )
}
