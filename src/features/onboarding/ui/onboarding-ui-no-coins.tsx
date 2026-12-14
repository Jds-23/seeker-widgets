import { useState } from 'react'
import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { WalletUiAddSol } from '@/features/wallet/ui/wallet-ui-add-sol'

import { OnboardingUiEmptyCircles, useCirclesScale } from './onboarding-ui-circles'
import { OnboardingUiPage, OnboardingUiTitle } from './onboarding-ui-page'

export function OnboardingUiNoCoins({
  address,
  onFinish,
  onPickWidget,
}: {
  address: string
  onFinish: () => void
  onPickWidget: () => void
}) {
  const [isAddingSol, setIsAddingSol] = useState(false)
  const scale = useCirclesScale()

  return (
    <OnboardingUiPage
      footer={
        <>
          <Button onPress={onPickWidget}>
            <Text>Pick a widget</Text>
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
      <View className="pt-5">
        <OnboardingUiTitle description="Your wallet is connected. Add some SOL to start trading, or watch what everyone else is buying first.">
          No coins yet
        </OnboardingUiTitle>
      </View>
      {isAddingSol ? <WalletUiAddSol address={address} onClose={() => setIsAddingSol(false)} /> : null}
    </OnboardingUiPage>
  )
}
