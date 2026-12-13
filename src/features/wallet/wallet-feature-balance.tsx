import Ionicons from '@expo/vector-icons/Ionicons'
import type { Lamports } from '@solana/kit'
import { Account } from '@wallet-ui/react-native-kit'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Linking, Pressable, View } from 'react-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { useGetBalance } from '@/features/wallet/data-access/use-get-balance'
import { AIRDROP_LAMPORTS, useRequestAirdrop, WEB_FAUCET_URL } from '@/features/wallet/data-access/use-request-airdrop'
import { formatError } from './util/format-error'
import { WalletUiStatusAlert } from './ui/wallet-ui-status-alert'
import { Text } from '@/components/ui/text'
import { COLORS } from '@/lib/look'

export const LAMPORTS_PER_SOL = 1_000_000_000n
function formatLamports(lamports: Lamports) {
  const fractional = lamports % LAMPORTS_PER_SOL
  const whole = lamports / LAMPORTS_PER_SOL

  if (fractional === 0n) {
    return `${whole.toLocaleString()} SOL`
  }

  const fractionalDisplay = fractional.toString().padStart(9, '0').replace(/0+$/, '')
  return `${whole.toLocaleString()}.${fractionalDisplay} SOL`
}

export function WalletFeatureBalance({ account }: { account: Account }) {
  const balance = useGetBalance(account.address)
  const airdrop = useRequestAirdrop(account.address)
  const { cluster } = useAppCluster()
  // Faucets only exist on devnet, testnet and localnet.
  const canAirdrop = ['solana:devnet', 'solana:localnet', 'solana:testnet'].includes(cluster.id)
  const value = balance.data?.value
  const balanceText = value !== undefined ? formatLamports(value) : balance.isError ? 'Unable to load' : 'Loading...'
  // A failed refetch keeps the last value, so say so rather than passing it off as current.
  const isStale = value !== undefined && balance.isError

  return (
    <Card className="w-full gap-3">
      <CardContent className="gap-3">
        <View className="gap-1">
          <View className="flex-row items-center gap-2">
            <Ionicons color={COLORS.wallet.ink} name="cash-outline" size={22} />
            <CardTitle className="flex-1">Balance</CardTitle>
            <Pressable
              accessibilityLabel="Refresh balance"
              accessibilityRole="button"
              className="min-h-11 min-w-11 items-center justify-center"
              disabled={balance.isFetching}
              onPress={() => void balance.refetch()}
            >
              <Ionicons
                color={COLORS.wallet.ink}
                name={balance.isFetching ? 'sync-outline' : 'refresh-outline'}
                size={20}
              />
            </Pressable>
          </View>
        </View>
        <View className="gap-1">
          <Text adjustsFontSizeToFit className="font-display text-[46px] leading-[52px]" numberOfLines={1}>
            {balanceText}
          </Text>
          {isStale ? <Text className="text-sm text-muted-foreground">Last known value; refresh failed</Text> : null}
        </View>
        {balance.isError ? (
          <WalletUiStatusAlert description={formatError(balance.error)} status="danger" title="Balance error" />
        ) : null}
        {canAirdrop ? (
          <Button disabled={airdrop.isPending} onPress={() => airdrop.mutate()} variant="secondary">
            <View className="flex-row items-center justify-center gap-2">
              <Ionicons color={COLORS.wallet.ink} name="water-outline" size={18} />
              <Text>
                {airdrop.isPending
                  ? 'Requesting airdrop...'
                  : `Request ${formatLamports(AIRDROP_LAMPORTS as Lamports)}`}
              </Text>
            </View>
          </Button>
        ) : null}
        {canAirdrop && airdrop.isSuccess ? (
          <WalletUiStatusAlert
            description={`Signature: ${airdrop.data.slice(0, 8)}...${airdrop.data.slice(-8)}`}
            status="success"
            title="Airdrop confirmed"
          />
        ) : null}
        {canAirdrop && airdrop.isError ? (
          <>
            <WalletUiStatusAlert description={formatError(airdrop.error)} status="danger" title="Airdrop failed" />
            <Button onPress={() => void Linking.openURL(WEB_FAUCET_URL)} variant="outline">
              <View className="flex-row items-center justify-center gap-2">
                <Ionicons color={COLORS.wallet.ink} name="open-outline" size={18} />
                <Text>Open web faucet</Text>
              </View>
            </Button>
          </>
        ) : null}
      </CardContent>
    </Card>
  )
}
