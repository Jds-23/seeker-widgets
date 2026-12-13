import Ionicons from '@expo/vector-icons/Ionicons'
import { Account } from '@wallet-ui/react-native-kit'
import * as Clipboard from 'expo-clipboard'
import { useState } from 'react'
import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { COLORS } from '@/lib/look'
import { showToast } from '@/lib/toast'
import { useGetPrimarySkrDomain } from '@/features/wallet/data-access/use-get-primary-skr-domain'
import { useHasSeekerGenesisToken } from '@/features/wallet/data-access/use-has-seeker-genesis-token'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { formatError } from '@/features/wallet/util/format-error'

export function WalletFeatureAccount({ account, disconnect }: { account: Account; disconnect: () => Promise<void> }) {
  const label = account.label ?? 'Mobile wallet'
  const [isDisconnecting, setIsDisconnecting] = useState(false)
  const { data: skrDomain } = useGetPrimarySkrDomain(account.address)
  const { data: isSeekerVerified } = useHasSeekerGenesisToken(account.address)

  async function handleCopyAddress() {
    await Clipboard.setStringAsync(account.address)
    showToast('Address copied')
  }

  async function handleDisconnect() {
    if (isDisconnecting) {
      return
    }

    setIsDisconnecting(true)
    try {
      await disconnect()
    } catch (error) {
      showToast('Could not disconnect wallet', formatError(error))
    } finally {
      setIsDisconnecting(false)
    }
  }

  return (
    <View>
      <View className="flex-row items-center">
        <Text className="flex-1 font-strong" numberOfLines={1}>
          {label} · {ellipsify(account.address, 4)}
        </Text>
        <Button
          accessibilityLabel="Copy wallet address"
          onPress={() => void handleCopyAddress()}
          size="icon"
          variant="ghost"
        >
          <Ionicons color={COLORS.wallet.ink} name="copy-outline" size={18} />
        </Button>
        <Button
          accessibilityLabel="Disconnect wallet"
          disabled={isDisconnecting}
          onPress={() => void handleDisconnect()}
          size="icon"
          variant="ghost"
        >
          <Ionicons color={COLORS.wallet.ink} name="power" size={18} />
        </Button>
      </View>
      {skrDomain || isSeekerVerified ? (
        <View className="flex-row flex-wrap items-center gap-x-3">
          {skrDomain ? <Text className="text-sm">{skrDomain}</Text> : null}
          {isSeekerVerified ? (
            <View className="flex-row items-center gap-1">
              <Ionicons color={COLORS.wallet.ink} name="checkmark-circle" size={16} />
              <Text className="text-sm">Seeker verified</Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  )
}
