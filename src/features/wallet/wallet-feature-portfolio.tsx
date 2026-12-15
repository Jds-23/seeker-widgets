import Ionicons from '@expo/vector-icons/Ionicons'
import { ActivityIndicator, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import type { PortfolioSnapshot } from '@/features/portfolio/data-access/coingecko-portfolio'
import { useTokenLogos } from '@/features/portfolio/data-access/use-token-logos'
import { useTrackPortfolio } from '@/features/portfolio/data-access/use-track-portfolio'
import { useWalletPortfolio } from '@/features/portfolio/data-access/use-wallet-portfolio'
import { PortfolioHoldingRow, PortfolioOtherRow } from '@/features/portfolio/ui/portfolio-holding-row'
import { PortfolioValueChart } from '@/features/portfolio/ui/portfolio-value-chart'
import { formatPct, formatSignedUsd, formatTime, formatUsd } from '@/features/portfolio/util/format-portfolio'
import { getProfit } from '@/features/portfolio/util/get-profit'
import { isEmptyPortfolio } from '@/features/portfolio/util/is-empty-portfolio'
import { WalletUiStatusAlert } from '@/features/wallet/ui/wallet-ui-status-alert'
import { formatError } from '@/features/wallet/util/format-error'
import { CHANGE_COLORS, COLORS, MUTED_COLORS } from '@/lib/look'

const SHOWN_HOLDINGS = 8

const chartColors = { ...CHANGE_COLORS.wallet, muted: MUTED_COLORS.wallet }

function changeStyle(value: number | null) {
  return value ? { color: CHANGE_COLORS.wallet[value > 0 ? 'up' : 'down'] } : undefined
}

export function WalletFeaturePortfolio({ address }: { address: string }) {
  const { error, isFetching, isTracked, refetch, snapshot } = useWalletPortfolio(address)
  const track = useTrackPortfolio()

  if (!snapshot) {
    return error && !isFetching ? (
      <View className="gap-3">
        <WalletUiStatusAlert description={formatError(error)} status="danger" title="Could not load your coins" />
        <Button onPress={() => void refetch()}>
          <Text>Try again</Text>
        </Button>
      </View>
    ) : (
      <View className="items-center gap-3 py-6">
        <ActivityIndicator color={COLORS.wallet.ink} />
        <Text>Loading your coins…</Text>
      </View>
    )
  }

  const isEmpty = isEmptyPortfolio(snapshot)
  const hasPnl = snapshot.realizedPnlUsd !== 0 || snapshot.unrealizedPnlUsd !== 0

  return (
    <View className="gap-5">
      <View>
        <Text adjustsFontSizeToFit className="font-display text-[46px] leading-[52px]" numberOfLines={1}>
          {formatUsd(snapshot.totalUsd)}
        </Text>
        <View className="flex-row items-center gap-2">
          <View className="flex-1">
            {isEmpty ? null : snapshot.change24hPct === null ? (
              <Text className="font-strong">— 24h</Text>
            ) : (
              <Text className="font-strong" style={changeStyle(snapshot.change24hPct)}>
                {formatSignedUsd(snapshot.change24hUsd)} ({formatPct(snapshot.change24hPct)}) 24h
              </Text>
            )}
            <Text className="text-sm text-muted-foreground">
              {isFetching
                ? 'Refreshing…'
                : `${error ? 'Last known value, ' : 'Updated '}${formatTime(snapshot.updatedAt)}`}
            </Text>
          </View>
          <Button
            accessibilityLabel="Refresh"
            disabled={isFetching}
            onPress={() => void refetch()}
            size="icon"
            variant="ghost"
          >
            <Ionicons color={COLORS.wallet.ink} name="refresh" size={20} />
          </Button>
        </View>
      </View>

      {error && !isFetching ? (
        <WalletUiStatusAlert description={formatError(error)} status="danger" title="Refresh failed" />
      ) : null}

      <WalletHoldings snapshot={snapshot} />

      {isTracked ? (
        isEmpty ? null : (
          <PortfolioValueChart colors={chartColors} hideTotal snapshot={snapshot} />
        )
      ) : (
        <View className="gap-2">
          <Button disabled={track.isPending} onPress={() => track.mutate(address)}>
            <Text>Show this wallet on my widget</Text>
          </Button>
          {isEmpty ? null : (
            <Text className="text-sm">
              Your Coin Stack widget isn’t following this wallet. Switch it to see the value chart here too.
            </Text>
          )}
        </View>
      )}
      {track.isError ? (
        <WalletUiStatusAlert
          description={formatError(track.error)}
          status="danger"
          title="Could not update your widget"
        />
      ) : null}

      {hasPnl ? (
        <View className="flex-row gap-4">
          <PnlStat label="Realized PnL" value={snapshot.realizedPnlUsd} />
          <PnlStat label="Unrealized PnL" value={snapshot.unrealizedPnlUsd} />
        </View>
      ) : null}

      <Text className="text-sm text-muted-foreground">Powered by CoinGecko API · GeckoTerminal</Text>
    </View>
  )
}

function WalletHoldings({ snapshot }: { snapshot: PortfolioSnapshot }) {
  const holdings = snapshot.holdings.slice(0, SHOWN_HOLDINGS)
  const hasProfit = holdings.some((holding) => getProfit(holding) !== null)
  const { data: logos } = useTokenLogos(holdings.map((holding) => holding.tokenAddress))
  const otherUsd = snapshot.totalUsd - holdings.reduce((sum, holding) => sum + holding.valueUsd, 0)
  const hasOther = otherUsd >= 0.01 && otherUsd > snapshot.totalUsd * 0.005

  if (holdings.length === 0 && !hasOther) {
    return <Text className="border-t border-border py-5">No coins yet</Text>
  }

  return (
    <View>
      {holdings.map((holding, index) => (
        <PortfolioHoldingRow
          holding={holding}
          key={`${holding.tokenAddress}-${index}`}
          logoUrl={logos?.[holding.tokenAddress]}
        />
      ))}
      {hasOther ? <PortfolioOtherRow valueUsd={otherUsd} /> : null}
      {hasProfit ? (
        <Text className="pt-3 text-sm text-muted-foreground">
          Up and Down compare with what you paid. Coins you didn’t buy show today’s move.
        </Text>
      ) : null}
    </View>
  )
}

function PnlStat({ label, value }: { label: string; value: number }) {
  return (
    <View className="flex-1 gap-1 border-t border-border pt-3">
      <Text className="text-[13px]">{label}</Text>
      <Text className="font-strong text-lg" style={changeStyle(value)}>
        {formatSignedUsd(value)}
      </Text>
    </View>
  )
}
