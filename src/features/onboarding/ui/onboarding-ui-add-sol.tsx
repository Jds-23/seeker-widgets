import * as Clipboard from 'expo-clipboard'
import { useState } from 'react'
import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { CoinRow } from '@/features/coin/ui/coin-ui-row'
import { TradeUiModal } from '@/features/trade/ui/trade-ui-modal'
import { ellipsify } from '@/features/wallet/util/ellipsify'

export function OnboardingUiAddSol({ address, onClose }: { address: string; onClose: () => void }) {
  const [isCopied, setIsCopied] = useState(false)

  async function handleCopy() {
    await Clipboard.setStringAsync(address)
    setIsCopied(true)
  }

  return (
    <TradeUiModal canClose onClose={onClose} title="Add SOL" visible>
      <Text>Send SOL to your address from an exchange or another wallet. You need a little for every trade.</Text>
      <View>
        <CoinRow label="Your address" value={ellipsify(address, 4)} />
        <CoinRow label="Network" value="Solana only" />
      </View>
      <Button accessibilityLiveRegion="polite" onPress={() => void handleCopy()}>
        <Text>{isCopied ? 'Copied' : 'Copy address'}</Text>
      </Button>
    </TradeUiModal>
  )
}
