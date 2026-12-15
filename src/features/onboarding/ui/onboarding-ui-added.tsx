import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { PRICE_ALERT_WIDGET_NAME } from '@/features/alerts/widget/price-alert-widget'
import { WIDGETS } from '@/features/memes/util/widget-catalog'
import { FRONT_PAGE_WIDGET_NAME } from '@/features/news/widget/front-page-widget'

import { OnboardingUiPage, OnboardingUiTitle } from './onboarding-ui-page'
import { OnboardingUiPreview } from './onboarding-ui-preview'
import { OnboardingUiStack } from './onboarding-ui-stack'

export function OnboardingUiAdded({
  address,
  onFinish,
  onGoHome,
  widgetName,
}: {
  address: string | null
  onFinish: () => void
  onGoHome: () => void
  widgetName: string
}) {
  const widget = WIDGETS.find(({ name }) => name === widgetName)
  const tapHint =
    widgetName === FRONT_PAGE_WIDGET_NAME
      ? 'Tap the chart on it to open SOL here.'
      : widgetName === PRICE_ALERT_WIDGET_NAME
        ? 'Tap it to pick a coin and name your price.'
        : 'Tap any coin on it to open that coin here.'

  return (
    <OnboardingUiPage
      footer={
        <>
          <Button onPress={onGoHome}>
            <Text>Take me there</Text>
          </Button>
          <Button onPress={onFinish} variant="ghost">
            <Text>Look around Tape</Text>
          </Button>
        </>
      }
      tone={widget ? 'paper' : 'wallet'}
    >
      <View className="grow justify-center">
        <View className="w-full max-w-[440px] self-center rounded-[34px] bg-[#27356f] px-3.5 py-[26px]">
          {widget ? <OnboardingUiPreview widget={widget} /> : address ? <OnboardingUiStack address={address} /> : null}
        </View>
      </View>
      <View className="pt-5">
        <OnboardingUiTitle description={`Android picks the spot, so swipe across if you don’t see it. ${tapHint}`}>
          It’s on your home screen
        </OnboardingUiTitle>
      </View>
    </OnboardingUiPage>
  )
}
