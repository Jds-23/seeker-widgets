import { View } from 'react-native'

import { Text } from '@/components/ui/text'
import { useTrackPortfolio } from '@/features/portfolio/data-access/use-track-portfolio'
import { formatUsd } from '@/features/portfolio/util/format-portfolio'
import { isEmptyPortfolio } from '@/features/portfolio/util/is-empty-portfolio'
import { PORTFOLIO_WIDGET_NAME } from '@/features/portfolio/widget/portfolio-widget'
import { ellipsify } from '@/features/wallet/util/ellipsify'

import { OnboardingUiAddActions } from './onboarding-ui-add-actions'
import { OnboardingUiCoinCircles, OnboardingUiEmptyCircles, useCirclesScale } from './onboarding-ui-circles'
import { OnboardingUiNoCoins } from './onboarding-ui-no-coins'
import { OnboardingUiPage, OnboardingUiTitle } from './onboarding-ui-page'
import { OnboardingUiAddStatus } from './onboarding-ui-status'
import { useAddWidget } from './use-add-widget'
import { useTopCoins } from './use-top-coins'

export function OnboardingUiCoins({
  address,
  onAdded,
  onFinish,
  onPickWidget,
}: {
  address: string
  onAdded: (name: string) => void
  onFinish: () => void
  onPickWidget: () => void
}) {
  const { coins, isTracked, logos, snapshot } = useTopCoins(address)
  const { add, isAdding, result } = useAddWidget(onAdded)
  const track = useTrackPortfolio()
  const scale = useCirclesScale()

  function handleAdd() {
    if (!isTracked) {
      track.mutate(address)
    }
    void add(PORTFOLIO_WIDGET_NAME)
  }

  if (snapshot && isEmptyPortfolio(snapshot)) {
    return <OnboardingUiNoCoins address={address} onAdded={onAdded} onFinish={onFinish} onPickWidget={onPickWidget} />
  }

  return (
    <OnboardingUiPage
      footer={
        <OnboardingUiAddActions
          isAdding={isAdding}
          label="Add Coin Stack"
          onAdd={handleAdd}
          onFinish={onFinish}
          result={result}
        />
      }
      tone="wallet"
    >
      {snapshot ? (
        <View>
          <Text className="font-strong">{ellipsify(address, 4)}</Text>
          <Text adjustsFontSizeToFit className="font-display text-[46px] leading-[52px]" numberOfLines={1}>
            {formatUsd(snapshot.totalUsd)}
          </Text>
        </View>
      ) : null}
      <View className="grow items-center justify-center py-6">
        {coins.length > 0 ? (
          <OnboardingUiCoinCircles coins={coins} logos={logos} scale={scale} />
        ) : (
          <OnboardingUiEmptyCircles scale={scale} />
        )}
      </View>
      <OnboardingUiAddStatus result={result} title="Coin Stack" />
      <View className="pt-5">
        {snapshot ? (
          <OnboardingUiTitle
            description={
              result === 'unsupported' ? undefined : 'The Coin Stack widget shows your total and your top coins.'
            }
          >
            Keep these on your home screen
          </OnboardingUiTitle>
        ) : (
          <OnboardingUiTitle description="Your coins will show up shortly. You can add the widget now and it fills in by itself.">
            Wallet connected
          </OnboardingUiTitle>
        )}
      </View>
    </OnboardingUiPage>
  )
}
