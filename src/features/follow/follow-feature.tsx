import type { Address } from '@solana/kit'
import { useQuery } from '@tanstack/react-query'
import { ActivityIndicator, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { CoinUiPage } from '@/features/coin/ui/coin-ui-page'
import { FollowUiHeader } from '@/features/follow/ui/follow-ui-header'
import { FollowUiHoldings } from '@/features/follow/ui/follow-ui-holdings'
import { fetchPortfolio } from '@/features/portfolio/data-access/coingecko-portfolio'
import { useFollowedWallets } from '@/features/portfolio/data-access/portfolio-store'
import { followWalletInWidget } from '@/features/portfolio/widget/widget-task-handler'
import { useGetPrimarySkrDomain } from '@/features/wallet/data-access/use-get-primary-skr-domain'
import { WalletUiStatusAlert } from '@/features/wallet/ui/wallet-ui-status-alert'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { formatError } from '@/features/wallet/util/format-error'
import { showToast } from '@/lib/toast'

const PIN_HELP = 'Long-press home → Widgets → Tape → Follow a wallet'

export function FollowFeature({ address }: { address: Address }) {
  const { data: skrDomain } = useGetPrimarySkrDomain(address)
  const followedLabel = useFollowedWallets().find(({ wallet }) => wallet.address === address)?.wallet.label ?? null
  const label = skrDomain ?? followedLabel
  const {
    data: snapshot,
    error,
    isFetching,
    refetch,
  } = useQuery({
    queryFn: () => fetchPortfolio(address),
    queryKey: ['follow-portfolio', address],
    staleTime: 60 * 1000,
  })

  async function followInWidget() {
    const isPinning = await followWalletInWidget({ address, label }).catch(() => false)
    showToast(isPinning ? 'Pick a spot for the widget' : PIN_HELP)
  }

  return (
    <CoinUiPage
      footer={
        <Button onPress={() => void followInWidget()}>
          <Text>Follow in another widget</Text>
        </Button>
      }
    >
      <FollowUiHeader name={label ?? ellipsify(address, 4)} snapshot={snapshot} />
      {snapshot ? (
        <FollowUiHoldings snapshot={snapshot} />
      ) : error && !isFetching ? (
        <View className="gap-3">
          <WalletUiStatusAlert description={formatError(error)} status="danger" title="Could not load this wallet" />
          <Button onPress={() => void refetch()} variant="outline">
            <Text>Try again</Text>
          </Button>
        </View>
      ) : (
        <View className="items-center gap-3 py-6">
          <ActivityIndicator />
          <Text>Loading coins…</Text>
        </View>
      )}
      <Text className="text-sm text-muted-foreground">Powered by CoinGecko API · GeckoTerminal</Text>
    </CoinUiPage>
  )
}
