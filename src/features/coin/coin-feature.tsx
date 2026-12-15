import { ActivityIndicator, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useCoin, useCoinMint } from '@/features/coin/data-access/use-coin'
import { CoinUiDetails } from '@/features/coin/ui/coin-ui-details'
import { CoinUiPage } from '@/features/coin/ui/coin-ui-page'
import { CoinUiTheme } from '@/features/coin/ui/coin-ui-theme'
import { isYoungCoin } from '@/features/memes/util/format-meme'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { TradeBar } from '@/features/trade/trade-bar'
import type { TradeSide } from '@/features/trade/util/trade-plan'
import { WalletUiStatusAlert } from '@/features/wallet/ui/wallet-ui-status-alert'
import { formatError } from '@/features/wallet/util/format-error'
import { coinColors } from '@/lib/look'

export function CoinFeature({
  mintOrId,
  openSide,
  sellPercent,
}: {
  mintOrId: string
  openSide?: TradeSide
  sellPercent?: bigint
}) {
  const { data: mint, error, refetch } = useCoinMint(mintOrId)

  if (mint) {
    return <CoinLoader mint={mint} openSide={openSide} sellPercent={sellPercent} />
  }
  return (
    <CoinUiPage>
      {error ? (
        <CoinError error={error} onRetry={() => void refetch()} />
      ) : mint === null ? (
        <CoinMissing description="CoinGecko lists no Solana address for this coin, so it can’t be shown here." />
      ) : (
        <CoinLoading />
      )}
    </CoinUiPage>
  )
}

function CoinLoader({ mint, openSide, sellPercent }: { mint: string; openSide?: TradeSide; sellPercent?: bigint }) {
  const { data: coin, dataUpdatedAt, error, refetch } = useCoin(mint)

  if (coin) {
    const colors = coinColors(
      coin.symbol,
      coin.mint,
      isYoungCoin(coin.graduationPct, coin.poolCreatedAt, dataUpdatedAt),
    )
    return (
      <CoinUiTheme colors={colors}>
        <CoinUiPage footer={<TradeBar coin={coin} openSide={openSide} sellPercent={sellPercent} />}>
          <CoinUiDetails coin={coin} ink={colors.ink} now={dataUpdatedAt} />
        </CoinUiPage>
      </CoinUiTheme>
    )
  }
  return (
    <CoinUiPage>
      {error ? (
        <CoinError error={error} onRetry={() => void refetch()} />
      ) : coin === null ? (
        <CoinMissing description="CoinGecko has no data for this address. It may be too new, or not a coin." />
      ) : (
        <CoinLoading />
      )}
    </CoinUiPage>
  )
}

function CoinLoading() {
  const { foregroundColor } = useTheme()

  return (
    <View className="items-center gap-3 py-10">
      <ActivityIndicator color={foregroundColor} />
      <Text>Loading coin…</Text>
    </View>
  )
}

function CoinMissing({ description }: { description: string }) {
  return (
    <View className="gap-2">
      <Text className="font-display text-[25px] leading-8" role="heading">
        Coin not found
      </Text>
      <Text>{description}</Text>
    </View>
  )
}

function CoinError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <View className="gap-3">
      <WalletUiStatusAlert description={formatError(error)} status="danger" title="Could not load this coin" />
      <Button onPress={onRetry}>
        <Text>Try again</Text>
      </Button>
    </View>
  )
}
