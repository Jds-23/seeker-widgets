import { useState, type PropsWithChildren } from 'react'
import { View } from 'react-native'
import { useMobileWallet } from '@wallet-ui/react-native-kit'

import { Button, type ButtonProps } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { getWatchedAddress } from '@/features/portfolio/data-access/portfolio-store'
import { useTrackPortfolio } from '@/features/portfolio/data-access/use-track-portfolio'
import { useWalletSignIn } from '@/features/wallet/data-access/use-wallet-sign-in'
import { WalletUiStatusAlert } from '@/features/wallet/ui/wallet-ui-status-alert'
import { formatError } from '@/features/wallet/util/format-error'
import { isWalletConnectionCanceled, isWalletRequestDeclined } from '@/features/wallet/util/wallet-error'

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

  return { description: formatError(error), title: 'Could not connect wallet' }
}

export function WalletUiConnectButton({
  children = 'Connect Wallet',
  size,
}: PropsWithChildren<{ size?: ButtonProps['size'] }>) {
  const { cluster } = useAppCluster()
  const { signIn } = useMobileWallet()
  const { mutateAsync } = useWalletSignIn({ cluster: cluster.id, signIn })
  const track = useTrackPortfolio()
  const [error, setError] = useState<{ description: string; title: string } | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)

  async function handleConnect() {
    setError(null)
    setIsConnecting(true)
    try {
      const { account } = await mutateAsync('Sign in to Tape.')
      if (getWatchedAddress() === null) {
        track.mutate(account.address)
      }
    } catch (caught) {
      setError(describeConnectError(caught))
    } finally {
      setIsConnecting(false)
    }
  }

  return (
    <View className="gap-3">
      <Button disabled={isConnecting} onPress={() => void handleConnect()} size={size}>
        <Text>{isConnecting ? 'Connecting...' : children}</Text>
      </Button>
      {error ? <WalletUiStatusAlert description={error.description} status="danger" title={error.title} /> : null}
    </View>
  )
}
