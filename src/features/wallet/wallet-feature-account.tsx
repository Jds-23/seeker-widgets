import Ionicons from '@expo/vector-icons/Ionicons'
import { Account } from '@wallet-ui/react-native-kit'
import * as Clipboard from 'expo-clipboard'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { useState } from 'react'
import { Pressable, View } from 'react-native'

import { Badge } from '@/components/ui/badge'
import { Text } from '@/components/ui/text'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { showToast } from '@/lib/toast'
import { useGetPrimarySkrDomain } from '@/features/wallet/data-access/use-get-primary-skr-domain'
import { useHasSeekerGenesisToken } from '@/features/wallet/data-access/use-has-seeker-genesis-token'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { formatError } from '@/features/wallet/util/format-error'

export function WalletFeatureAccount({ account, disconnect }: { account: Account; disconnect: () => Promise<void> }) {
  const label = account.label ?? 'Mobile wallet'
  const { tintColor } = useTheme()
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
    <Card className="gap-2 p-5">
      <View className="flex-row items-center gap-2">
        <Ionicons color={tintColor} name="wallet-outline" size={22} />
        <CardTitle className="flex-1 text-xl font-bold">{label}</CardTitle>
        <Pressable
          accessibilityLabel="Disconnect wallet"
          accessibilityRole="button"
          className="items-center justify-center rounded-full"
          disabled={isDisconnecting}
          onPress={() => void handleDisconnect()}
        >
          <Ionicons color={tintColor} name="power" size={18} />
        </Pressable>
      </View>
      <View className="flex-row items-center gap-2">
        <CardDescription className="leading-relaxed">
          {skrDomain ? `${skrDomain} · ${ellipsify(account.address)}` : ellipsify(account.address)}
        </CardDescription>
        <Pressable
          accessibilityLabel="Copy wallet address"
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => void handleCopyAddress()}
        >
          <Ionicons color={tintColor} name="copy-outline" size={16} />
        </Pressable>
      </View>
      {isSeekerVerified ? (
        <Badge className="self-start border-transparent bg-success/15">
          <Text className="text-success">Seeker verified</Text>
        </Badge>
      ) : null}
    </Card>
  )
}
