import { router, useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { CoinUiPage } from '@/features/coin/ui/coin-ui-page'
import { FollowSetupInput } from '@/features/follow/setup/follow-setup-input'
import { refreshFollowWidget } from '@/features/follow/widget/follow-task-handler'
import { getWidgetWallet, setWidgetWallet } from '@/features/portfolio/data-access/portfolio-store'
import type { WalletTarget } from '@/features/wallet/data-access/resolve-wallet-input'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { showToast } from '@/lib/toast'

export default function FollowSetup() {
  const { widget } = useLocalSearchParams<{ widget?: string }>()
  const widgetId = Number(widget)
  const isValidWidget = Boolean(widget) && Number.isInteger(widgetId) && widgetId > 0

  if (!isValidWidget) {
    return (
      <CoinUiPage>
        <View className="gap-3">
          <Text className="font-display text-[25px] leading-8" role="heading">
            Add the Follow a wallet widget again
          </Text>
          <Button onPress={() => router.replace('/')}>
            <Text>Go home</Text>
          </Button>
        </View>
      </CoinUiPage>
    )
  }

  const followed = getWidgetWallet(widgetId)

  async function save(wallet: WalletTarget) {
    setWidgetWallet(widgetId, wallet)
    await refreshFollowWidget(widgetId)
    showToast(`Now following ${wallet.label ?? ellipsify(wallet.address, 4)}`)
    router.replace('/')
  }

  return (
    <CoinUiPage>
      <Text className="font-display text-[25px] leading-8" role="heading">
        Follow a wallet
      </Text>
      <Text>Pick any wallet to watch on your home screen.</Text>
      <FollowSetupInput initialValue={followed?.label ?? followed?.address ?? ''} onSave={save} />
    </CoinUiPage>
  )
}
