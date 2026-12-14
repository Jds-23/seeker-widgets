import { View } from 'react-native'

import { Text } from '@/components/ui/text'
import { formatChangeToday, formatUsd } from '@/features/portfolio/util/format-portfolio'

import { OnboardingUiCoinCircles, OnboardingUiEmptyCircles, useCirclesScale } from './onboarding-ui-circles'
import { useTopCoins } from './use-top-coins'

const CIRCLES_SCALE = 0.52

export function OnboardingUiStack({ address }: { address: string }) {
  const { coins, logos, snapshot } = useTopCoins(address)
  const scale = useCirclesScale() * CIRCLES_SCALE
  const total = snapshot ? formatUsd(snapshot.totalUsd) : null

  return (
    <View
      accessibilityLabel={`Coin Stack widget: ${total ?? 'loading'}`}
      accessible
      className="w-full justify-between overflow-hidden rounded-[28px] bg-background px-4 py-3"
      role="img"
      style={{ aspectRatio: 364 / 180 }}
    >
      <View>
        <Text
          adjustsFontSizeToFit
          allowFontScaling={false}
          className={total ? 'font-display text-[38px] leading-[44px]' : 'font-display text-[25px] leading-8'}
          numberOfLines={1}
        >
          {total ?? 'Loading coins…'}
        </Text>
        {snapshot && snapshot.change24hPct !== null ? (
          <Text allowFontScaling={false} className="font-strong text-sm">
            {formatChangeToday(snapshot.change24hPct)}
          </Text>
        ) : null}
      </View>
      <View className="self-end">
        {coins.length > 0 ? (
          <OnboardingUiCoinCircles coins={coins} logos={logos} scale={scale} />
        ) : (
          <OnboardingUiEmptyCircles count={3} scale={scale} />
        )}
      </View>
    </View>
  )
}
