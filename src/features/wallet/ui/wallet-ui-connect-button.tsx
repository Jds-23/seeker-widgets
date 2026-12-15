import { type PropsWithChildren } from 'react'
import { View } from 'react-native'

import { Button, type ButtonProps } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useConnectWallet } from '@/features/wallet/data-access/use-connect-wallet'
import { WalletUiStatusAlert } from '@/features/wallet/ui/wallet-ui-status-alert'
import { formatError } from '@/features/wallet/util/format-error'
import {
  isWalletConnectionCanceled,
  isWalletNotFound,
  isWalletRequestDeclined,
} from '@/features/wallet/util/wallet-error'

function describeConnectError(error: unknown) {
  if (isWalletConnectionCanceled(error)) {
    return {
      description: 'The wallet connection request was dismissed before authorization completed.',
      title: 'Wallet connection canceled',
    }
  }

  if (isWalletRequestDeclined(error)) {
    return {
      description: 'Your wallet did not approve the sign-in, so it is not connected. Signing in is free. Try again.',
      title: 'Sign-in not approved',
    }
  }

  if (isWalletNotFound(error)) {
    return {
      description:
        'Install a Solana wallet, such as Phantom or Solflare (or Fake Wallet on an emulator), then try again.',
      title: 'No wallet app found',
    }
  }

  return { description: formatError(error), title: 'Could not connect wallet' }
}

export function WalletUiConnectButton({
  children = 'Connect Wallet',
  size,
}: PropsWithChildren<{ size?: ButtonProps['size'] }>) {
  const { connect, error, isConnecting } = useConnectWallet()
  const alert = error ? describeConnectError(error) : null

  return (
    <View className="gap-3">
      <Button disabled={isConnecting} onPress={() => void connect()} size={size}>
        <Text>{isConnecting ? 'Connecting...' : children}</Text>
      </Button>
      {alert ? <WalletUiStatusAlert description={alert.description} status="danger" title={alert.title} /> : null}
    </View>
  )
}
