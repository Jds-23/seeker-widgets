import { useWindowDimensions, View } from 'react-native'

import type { PortfolioHolding } from '@/features/portfolio/data-access/coingecko-portfolio'
import { TokenLogo } from '@/features/portfolio/ui/portfolio-holding-row'
import { cn } from '@/lib/utils'

const RADII = [58, 54, 50, 46, 42]
const STEP = 58
const ROW_WIDTH = 332
const SCREEN_PADDING = 40
const MAX_SCALE = 1.2
const LARGE_SCALE = 0.7

export function useCirclesScale() {
  const { width } = useWindowDimensions()
  return Math.min(MAX_SCALE, (width - SCREEN_PADDING) / ROW_WIDTH)
}

export function OnboardingUiEmptyCircles({ count = RADII.length, scale }: { count?: number; scale: number }) {
  return (
    <View accessibilityElementsHidden className="flex-row items-center" importantForAccessibility="no-hide-descendants">
      {RADII.slice(0, count)
        .map((radius, index) => (
          <View
            className="rounded-full border-[3px] border-dashed border-[#7d5bd0] bg-secondary"
            key={radius}
            style={circleStyle(index, count, scale)}
          />
        ))
        .reverse()}
    </View>
  )
}

export function OnboardingUiCoinCircles({
  coins,
  logos,
  scale,
}: {
  coins: PortfolioHolding[]
  logos?: Record<string, string>
  scale: number
}) {
  const isLarge = scale > LARGE_SCALE

  return (
    <View accessibilityLabel="Your top coins" accessible className="flex-row items-center" role="img">
      {coins
        .map(({ symbol, tokenAddress }, index) => {
          const url = logos?.[tokenAddress]
          return (
            <View key={`${tokenAddress}-${index}`} style={circleStyle(index, coins.length, scale)}>
              <TokenLogo
                className={cn('size-full', isLarge && 'border-4')}
                key={url}
                symbol={symbol}
                textClassName={isLarge ? 'text-4xl leading-[44px]' : undefined}
                url={url}
              />
            </View>
          )
        })
        .reverse()}
    </View>
  )
}

function circleStyle(index: number, count: number, scale: number) {
  const size = RADII[index] * 2 * scale
  const isFirst = index === count - 1
  const marginLeft = isFirst ? 0 : (STEP - RADII[index] - RADII[index + 1]) * scale
  return { height: size, marginLeft, width: size }
}
