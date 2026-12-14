import { Image, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

import { OnboardingUiPage, OnboardingUiTitle } from './onboarding-ui-page'

const DECK = [
  require('@/assets/widget-preview/front-page.png'),
  require('@/assets/widget-preview/big-wallets.png'),
  require('@/assets/widget-preview/winners.png'),
  require('@/assets/widget-preview/trending.png'),
]

export function OnboardingUiWelcome({ onStart }: { onStart: () => void }) {
  return (
    <OnboardingUiPage
      footer={
        <Button onPress={onStart}>
          <Text>Get started</Text>
        </Button>
      }
      tone="launch"
    >
      <View
        accessibilityLabel="Four Tape widgets: Front Page, Big Wallets, Winners and Trending"
        accessible
        className="w-full max-w-[440px] self-center"
        role="img"
      >
        {DECK.map((source, index) => (
          <View
            className="w-full overflow-hidden border-t-[3px] border-background"
            key={index}
            style={{ aspectRatio: 600 / 572, borderRadius: '8%', marginTop: index === 0 ? 0 : '-82.6%' }}
          >
            <Image resizeMode="cover" source={source} style={{ height: '100%', width: '100%' }} />
          </View>
        ))}
      </View>
      <View className="mt-auto pt-5">
        <OnboardingUiTitle description="See a coin on a widget. Check it. Buy or sell it.">
          Your home screen is the trading desk
        </OnboardingUiTitle>
      </View>
    </OnboardingUiPage>
  )
}
