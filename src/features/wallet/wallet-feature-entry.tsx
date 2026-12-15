import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Link } from 'expo-router'
import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { AlertsUiWalletLink } from '@/features/alerts/ui/alerts-ui-wallet-link'
import { FollowUiList } from '@/features/follow/ui/follow-ui-list'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { WalletFeatureConnected } from '@/features/wallet/wallet-feature-connected'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { WalletUiTheme } from '@/features/wallet/ui/wallet-ui-theme'

const CIRCLE_SIZES = [84, 78, 72]

export function WalletFeatureEntry() {
  const wallet = useMobileWallet()
  const { account } = wallet

  return (
    <WalletUiTheme>
      <ShellUiPage>
        {account ? (
          <WalletFeatureConnected account={account} wallet={wallet} />
        ) : (
          <View className="gap-5 pt-4">
            <View className="flex-row-reverse items-center self-start">
              {CIRCLE_SIZES.map((size, index) => (
                <View
                  className="rounded-full border-[3px] border-dashed border-[#7d5bd0] bg-secondary"
                  key={size}
                  style={{ height: size, marginRight: index === 0 ? 0 : -34, width: size }}
                />
              ))}
            </View>
            <Text className="font-display text-[40px] leading-[44px]" role="heading">
              Put your wallet here
            </Text>
            <Text>Connecting only shares your address. Nothing moves without your approval.</Text>
            <View className="gap-3">
              <WalletUiConnectButton size="lg">Connect Wallet</WalletUiConnectButton>
              <Link asChild href="/portfolio">
                <Button variant="outline">
                  <Text>Track another wallet</Text>
                </Button>
              </Link>
              <AlertsUiWalletLink />
            </View>
            <FollowUiList />
          </View>
        )}
      </ShellUiPage>
    </WalletUiTheme>
  )
}
