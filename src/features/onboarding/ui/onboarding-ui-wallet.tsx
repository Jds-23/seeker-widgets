import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useConnectWallet } from '@/features/wallet/data-access/use-connect-wallet'
import { isWalletNotFound } from '@/features/wallet/util/wallet-error'

import { OnboardingUiEmptyCircles, useCirclesScale } from './onboarding-ui-circles'
import { OnboardingUiPage, OnboardingUiTitle } from './onboarding-ui-page'
import { OnboardingUiStatus } from './onboarding-ui-status'

function describeError(error: unknown) {
  if (!error) {
    return null
  }
  return isWalletNotFound(error)
    ? 'No Solana wallet on this phone. Install Phantom or Solflare (or Fake Wallet on an emulator), or carry on without one.'
    : 'Not connected. You can try again any time.'
}

export function OnboardingUiWallet({
  onConnected,
  onLater,
}: {
  onConnected: (address: string) => void
  onLater: () => void
}) {
  const { connect, error, isConnecting } = useConnectWallet()
  const scale = useCirclesScale()

  async function handleConnect() {
    const address = await connect()
    if (address) {
      onConnected(address)
    }
  }

  return (
    <OnboardingUiPage
      footer={
        <>
          <Button disabled={isConnecting} onPress={() => void handleConnect()}>
            <Text>{isConnecting ? 'Connecting...' : error ? 'Try again' : 'Connect wallet'}</Text>
          </Button>
          <Button onPress={onLater} variant="ghost">
            <Text>Not now</Text>
          </Button>
        </>
      }
      tone="wallet"
    >
      <View className="grow items-center justify-center py-6">
        <OnboardingUiEmptyCircles scale={scale} />
      </View>
      <OnboardingUiStatus message={describeError(error)} />
      <View className="pt-5">
        <OnboardingUiTitle description="Connecting only shares your address. Nothing moves without your approval.">
          Put your wallet here
        </OnboardingUiTitle>
      </View>
    </OnboardingUiPage>
  )
}
