import { router } from 'expo-router'
import { Keyboard, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useTrackPortfolio } from '@/features/portfolio/data-access/use-track-portfolio'
import { followWalletInWidget } from '@/features/portfolio/widget/widget-task-handler'
import type { WalletTarget } from '@/features/wallet/data-access/resolve-wallet-input'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { showToast } from '@/lib/toast'

const PIN_HELP = 'Long-press home → Widgets → Tape Portfolio → Follow a wallet'

export function SearchUiWallet({
  error,
  name,
  onRetry,
  wallet,
}: {
  error: Error | null
  name: string
  onRetry: () => void
  wallet: WalletTarget | undefined
}) {
  const track = useTrackPortfolio()

  function trackPortfolio(address: string) {
    track.mutate(address)
    Keyboard.dismiss()
    router.push('/portfolio')
  }

  async function followInWidget(target: WalletTarget) {
    const isPinning = await followWalletInWidget(target).catch(() => false)
    showToast(isPinning ? 'Pick a spot for the widget' : PIN_HELP)
  }

  if (error) {
    const isMissing = error.message.startsWith('No wallet owns')
    return (
      <View className="gap-3">
        <Text accessibilityLiveRegion="polite" className="font-display text-[25px] leading-8">
          {isMissing ? 'No wallet found' : 'Search didn’t work'}
        </Text>
        <Text>{error.message}</Text>
        {isMissing ? null : (
          <Button onPress={onRetry}>
            <Text>Try again</Text>
          </Button>
        )}
      </View>
    )
  }

  if (!wallet) {
    return (
      <Text accessibilityLiveRegion="polite" className="text-[15px]">
        Searching…
      </Text>
    )
  }

  const label = wallet.label ?? name
  const address = ellipsify(wallet.address, 4)

  return (
    <View className="gap-3">
      <Text accessibilityLiveRegion="polite" className="text-[15px]">
        1 wallet found
      </Text>
      <View className="gap-3 border-t border-border px-1 py-3">
        <View accessibilityLabel={`${label}, address ${address}`}>
          <Text className="font-strong" numberOfLines={1}>
            {label}
          </Text>
          <Text className="text-[13px]" numberOfLines={1}>
            {address}
          </Text>
        </View>
        <View className="gap-3">
          <Button onPress={() => trackPortfolio(wallet.address)}>
            <Text>Track portfolio</Text>
          </Button>
          <Button onPress={() => void followInWidget(wallet)} variant="outline">
            <Text>Follow in a widget</Text>
          </Button>
        </View>
      </View>
    </View>
  )
}
