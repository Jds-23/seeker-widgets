import { useState, type PropsWithChildren } from 'react'
import { View } from 'react-native'

import { Button, type ButtonProps } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { WalletUiStatusAlert } from '@/features/wallet/ui/wallet-ui-status-alert'
import { formatError } from '@/features/wallet/util/format-error'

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

export function WalletUiConnectButton({
  children = 'Connect Wallet',
  connect,
  size,
}: PropsWithChildren<{ connect: () => Promise<unknown>; size?: ButtonProps['size'] }>) {
  const [error, setError] = useState<{ description: string; title: string } | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)

  async function handleConnect() {
    setError(null)
    setIsConnecting(true)
    try {
      await connect()
    } catch (caught) {
      const isCanceled = isWalletConnectionCanceled(caught)
      setError({
        description: isCanceled
          ? 'The wallet connection request was dismissed before authorization completed.'
          : formatError(caught),
        title: isCanceled ? 'Wallet connection canceled' : 'Could not connect wallet',
      })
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
