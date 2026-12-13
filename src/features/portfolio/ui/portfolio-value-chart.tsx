import { useState } from 'react'
import { ActivityIndicator, Pressable, View } from 'react-native'
import { useAnimatedReaction, useDerivedValue } from 'react-native-reanimated'
import { Circle, DashPathEffect, LinearGradient, Line as SkiaLine, vec } from 'react-native-skia'
import { Area, CartesianChart, type ChartBounds, Line, useChartPressState } from 'victory-native'
import { scheduleOnRN } from 'react-native-worklets'

import { Text } from '@/components/ui/text'
import type { PortfolioSnapshot } from '@/features/portfolio/data-access/coingecko-portfolio'
import { CHART_RANGES, type ChartRange } from '@/features/portfolio/data-access/portfolio-store'
import { usePortfolioChart } from '@/features/portfolio/data-access/use-portfolio-chart'
import { formatPct, formatSignedUsd, formatUsd } from '@/features/portfolio/util/format-portfolio'
import { cn } from '@/lib/utils'
import { useTheme } from '@/features/shell/data-access/use-theme'

const UP = '#16A34A'
const DOWN = '#DC2626'
const CHART_HEIGHT = 180
const RANGES = Object.keys(CHART_RANGES) as ChartRange[]

function formatPointTime(t: number, range: ChartRange) {
  const date = new Date(t)
  const day = date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
  if (range === '30D') {
    return day
  }
  const time = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  return range === '1D' ? time : `${day}, ${time}`
}

export function PortfolioValueChart({ snapshot }: { snapshot: PortfolioSnapshot }) {
  const { mutedColor } = useTheme()
  const [range, setRange] = useState<ChartRange>('7D')
  const { error, isLoading, points } = usePortfolioChart(snapshot, range)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const { state } = useChartPressState({ x: 0, y: { est: 0, real: 0, v: 0 } })
  const [bounds, setBounds] = useState<ChartBounds>({ bottom: CHART_HEIGHT, left: 0, right: 0, top: 0 })
  const crosshairTop = useDerivedValue(() => vec(state.x.position.value, bounds.top))
  const crosshairBottom = useDerivedValue(() => vec(state.x.position.value, bounds.bottom))

  useAnimatedReaction(
    () => (state.isActive.value ? state.matchedIndex.value : -1),
    (index, previous) => {
      if (index !== previous) {
        scheduleOnRN(setActiveIndex, index >= 0 ? index : null)
      }
    },
  )

  // Estimated and recorded points get their own keys: the estimate is drawn dashed, recorded values solid.
  // The first recorded point is in both so the two segments join up.
  const firstReal = points.findIndex((point) => !point.estimated)
  const data = points.map((point, index) => ({
    est: point.estimated || index === firstReal ? point.v : null,
    real: point.estimated ? null : point.v,
    t: point.t,
    v: point.v,
  }))
  const hasEstimate = points.some((point) => point.estimated)

  const first = points[0]
  const last = points.at(-1)
  const active = activeIndex !== null ? points[activeIndex] : undefined
  const shown = active ?? last
  const changeUsd = first && shown ? shown.v - first.v : 0
  const changePct = first && first.v > 0 && shown ? (changeUsd / first.v) * 100 : null
  const color = changeUsd >= 0 ? UP : DOWN

  return (
    <View className="gap-3">
      <View className="gap-1">
        <Text className="text-3xl font-bold text-neutral-900 dark:text-white">
          {formatUsd(shown?.v ?? snapshot.totalUsd)}
        </Text>
        <View className="flex-row items-center gap-2">
          <Text className="font-semibold" style={{ color }}>
            {formatSignedUsd(changeUsd)} ({formatPct(changePct)})
          </Text>
          <Text className="text-sm text-neutral-500 dark:text-neutral-400">
            {active ? `${formatPointTime(active.t, range)}${active.estimated ? ' · est.' : ''}` : range}
          </Text>
        </View>
      </View>

      <View style={{ height: CHART_HEIGHT }}>
        {points.length >= 2 ? (
          <CartesianChart
            chartPressState={state}
            data={data}
            domainPadding={{ bottom: 12, top: 12 }}
            frame={{ lineWidth: 0 }}
            xAxis={{ lineWidth: 0, tickCount: 0 }}
            yAxis={[{ lineWidth: 0, tickCount: 0 }]}
            onChartBoundsChange={setBounds}
            xKey="t"
            yKeys={['v', 'est', 'real']}
          >
            {({ chartBounds, points: chartPoints }) => (
              <>
                <Area connectMissingData curveType="monotoneX" points={chartPoints.v} y0={chartBounds.bottom}>
                  <LinearGradient
                    colors={[`${color}55`, `${color}00`]}
                    end={vec(0, chartBounds.bottom)}
                    start={vec(0, chartBounds.top)}
                  />
                </Area>
                <Line color={color} curveType="monotoneX" points={chartPoints.real} strokeWidth={2.5} />
                {hasEstimate ? (
                  <Line color={color} curveType="monotoneX" opacity={0.7} points={chartPoints.est} strokeWidth={2}>
                    <DashPathEffect intervals={[6, 5]} />
                  </Line>
                ) : null}
                {active ? (
                  <>
                    <SkiaLine color={mutedColor} opacity={0.5} p1={crosshairTop} p2={crosshairBottom} strokeWidth={1} />
                    <Circle color={color} cx={state.x.position} cy={state.y.v.position} r={5} />
                  </>
                ) : null}
              </>
            )}
          </CartesianChart>
        ) : (
          <View className="flex-1 items-center justify-center gap-2">
            {isLoading ? <ActivityIndicator color={mutedColor} /> : null}
            <Text className="text-center text-sm text-neutral-500 dark:text-neutral-400">
              {isLoading
                ? 'Loading price history…'
                : error
                  ? 'Price history unavailable. The chart fills in as the widget refreshes.'
                  : 'Not enough data yet. The chart fills in as the widget refreshes.'}
            </Text>
          </View>
        )}
      </View>

      <View className="flex-row items-center justify-between">
        <View className="flex-row gap-1">
          {RANGES.map((item) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: item === range }}
              className={cn('rounded-full px-3 py-1', item === range && 'bg-neutral-200 dark:bg-neutral-800')}
              key={item}
              onPress={() => setRange(item)}
            >
              <Text
                className={cn(
                  'text-sm font-semibold',
                  item === range ? 'text-neutral-900 dark:text-white' : 'text-neutral-500 dark:text-neutral-400',
                )}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </View>
        {hasEstimate ? (
          <Text className="text-xs text-neutral-500 dark:text-neutral-400">- - estimated from prices</Text>
        ) : null}
      </View>
    </View>
  )
}
