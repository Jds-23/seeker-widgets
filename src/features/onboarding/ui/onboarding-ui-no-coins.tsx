import { useState } from 'react'
import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { BIG_WALLETS_WIDGET_NAME } from '@/features/whales/widget/big-wallets-widget'
import { WalletUiAddSol } from '@/features/wallet/ui/wallet-ui-add-sol'

import { OnboardingUiEmptyCircles, useCirclesScale } from './onboarding-ui-circles'
import { OnboardingUiPage, OnboardingUiTitle } from './onboarding-ui-page'
import { OnboardingUiAddStatus } from './onboarding-ui-status'
import { useAddWidget } from './use-add-widget'

export function OnboardingUiNoCoins({
  address,
  onAdded,
  onFinish,
  onPickWidget,
}: {
  address: string
  // When given, "Watch what big wallets buy" adds the Big Wallets widget right here.
  // Without it, the button opens the widget picker, which also starts on Big Wallets.
  onAdded?: (name: string) => void
  onFinish: () => void
  onPickWidget: () => void
}) {
  const [isAddingSol, setIsAddingSol] = useState(false)
  const { add, isAdding, result } = useAddWidget(onAdded ?? (() => undefined))
  const scale = useCirclesScale()

  function handleWatch() {
    if (onAdded && result !== 'unsupported') {
      void add(BIG_WALLETS_WIDGET_NAME)
    } else {
      onPickWidget()
    }
  }

  return (
    <OnboardingUiPage
      footer={
        <>
          <Button disabled={isAdding} onPress={handleWatch}>
            <Text>{result === 'cancelled' ? 'Try again' : 'Watch what big wallets buy'}</Text>
          </Button>
          <Button onPress={() => setIsAddingSol(true)} variant="outline">
            <Text>Add SOL</Text>
          </Button>
          <Button onPress={onFinish} variant="ghost">
            <Text>Skip</Text>
          </Button>
        </>
      }
      tone="wallet"
    >
      <View className="grow items-center justify-center py-6">
        <OnboardingUiEmptyCircles scale={scale} />
      </View>
      <OnboardingUiAddStatus result={result} title="Big Wallets" />
      <View className="pt-5">
        <OnboardingUiTitle description="Your wallet is connected. Put Big Wallets on your home screen to see which coins big wallets bought in the last hour. Add SOL when you want to buy one.">
          No coins yet
        </OnboardingUiTitle>
      </View>
      {isAddingSol ? <WalletUiAddSol address={address} onClose={() => setIsAddingSol(false)} /> : null}
    </OnboardingUiPage>
  )
}
