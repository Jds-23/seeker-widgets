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

const AUTHORIZATION_FAILED_CODE = '-1'
const NOT_SIGNED_CODE = '-3'

function getErrorCode(error: unknown) {
  if (error !== null && typeof error === 'object' && 'code' in error) {
    return String(error.code)
  }

  return ''
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message
  }

  if (error !== null && typeof error === 'object' && 'message' in error) {
    return String(error.message)
  }

  return typeof error === 'string' ? error : ''
}

function isWalletConnectionCanceled(error: unknown) {
  const code = getErrorCode(error)
  const message = getErrorMessage(error)

  return (
    code === 'ERROR_ASSOCIATION_CANCELLED' ||
    code === 'Session not established: Local association cancelled by user' ||
    message.includes('CancellationException') ||
    message.includes('Local association cancelled by user')
  )
}

function describeConnectError(error: unknown) {
  if (isWalletConnectionCanceled(error)) {
    return {
      description: 'The wallet connection request was dismissed before authorization completed.',
      title: 'Wallet connection canceled',
    }
  }

  if ([AUTHORIZATION_FAILED_CODE, NOT_SIGNED_CODE].includes(getErrorCode(error))) {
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
