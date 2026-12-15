import Ionicons from '@expo/vector-icons/Ionicons'
import type { Account, useMobileWallet } from '@wallet-ui/react-native-kit'
import { Link } from 'expo-router'
import { useEffect } from 'react'
import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { AlertsUiWalletLink } from '@/features/alerts/ui/alerts-ui-wallet-link'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { FollowUiList } from '@/features/follow/ui/follow-ui-list'
import { setLastConnectedAddress } from '@/features/portfolio/data-access/portfolio-store'
import { WalletFeatureAccount } from '@/features/wallet/wallet-feature-account'
import { WalletFeatureBalance } from '@/features/wallet/wallet-feature-balance'
import { WalletFeaturePortfolio } from '@/features/wallet/wallet-feature-portfolio'
import { COLORS } from '@/lib/look'

export function WalletFeatureConnected({
  account,
  wallet,
}: {
  account: Account
  wallet: ReturnType<typeof useMobileWallet>
}) {
  const { cluster } = useAppCluster()
  const { address } = account
  const isMainnet = cluster.id === 'solana:mainnet'

  useEffect(() => {
    // The widget configuration screen runs without the wallet provider; this lets it offer this wallet.
    setLastConnectedAddress(address)
  }, [address])

  return (
    <View className="gap-5">
      <View className="gap-1">
        <WalletFeatureAccount account={account} disconnect={wallet.disconnect} />
        {isMainnet ? <WalletFeaturePortfolio address={address} key={address} /> : null}
      </View>
      {isMainnet ? null : <WalletFeatureBalance account={account} />}
      <View className="gap-3">
        <Link asChild href="/wallet/activity">
          <Button variant="outline">
            <Ionicons color={COLORS.wallet.ink} name="time-outline" size={18} />
            <Text>Activity</Text>
          </Button>
        </Link>
        <AlertsUiWalletLink />
        <Link asChild href="/portfolio">
          <Button variant="outline">
            <Text>Track another wallet</Text>
          </Button>
        </Link>
      </View>
      <FollowUiList />
      {isMainnet ? <Text className="text-sm">Powered by CoinGecko API · GeckoTerminal</Text> : null}
    </View>
  )
}
