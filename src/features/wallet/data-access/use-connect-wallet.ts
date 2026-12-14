import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useState } from 'react'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { getWatchedAddress } from '@/features/portfolio/data-access/portfolio-store'
import { useTrackPortfolio } from '@/features/portfolio/data-access/use-track-portfolio'
import { waitUntilActive } from '@/lib/wait-until-active'

import { useWalletSignIn } from './use-wallet-sign-in'

export function useConnectWallet() {
  const { cluster } = useAppCluster()
  const { signIn } = useMobileWallet()
  const { mutateAsync } = useWalletSignIn({ cluster: cluster.id, signIn })
  const track = useTrackPortfolio()
  const [error, setError] = useState<unknown>(null)
  const [isConnecting, setIsConnecting] = useState(false)

  async function connect(): Promise<string | null> {
    setError(null)
    setIsConnecting(true)
    try {
      const { account } = await mutateAsync('Sign in to Tape.')
      await waitUntilActive()
      if (getWatchedAddress() === null) {
        track.mutate(account.address)
      }
      return account.address
    } catch (caught) {
      setError(caught)
      return null
    } finally {
      setIsConnecting(false)
    }
  }

  return { connect, error, isConnecting }
}
