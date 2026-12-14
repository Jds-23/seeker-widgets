import { View } from 'react-native'

import { Text } from '@/components/ui/text'
import { CoinRow } from '@/features/coin/ui/coin-ui-row'
import { formatPrice } from '@/features/memes/util/format-meme'
import { useWalletPortfolio } from '@/features/portfolio/data-access/use-wallet-portfolio'
import { formatQuantity, formatUsd } from '@/features/portfolio/util/format-portfolio'
import { getProfit } from '@/features/portfolio/util/get-profit'

function formatSinceBought(pct: number) {
  const digits = Math.abs(pct).toLocaleString('en-US', { maximumFractionDigits: 1, minimumFractionDigits: 1 })
  return `${pct < 0 ? '−' : '+'}${digits}% since you bought`
}

export function CoinUiHolding({ address, mint }: { address: string; mint: string }) {
  const { snapshot } = useWalletPortfolio(address)
  const matches = snapshot?.holdings.filter((holding) => holding.tokenAddress === mint) ?? []
  if (matches.length === 0) {
    return null
  }

  const averageBuyUsd = matches[0].averageBuyUsd ?? null
  const balance = matches.reduce((sum, holding) => sum + holding.balance, 0)
  const valueUsd = matches.reduce((sum, holding) => sum + holding.valueUsd, 0)
  const profit = getProfit({ averageBuyUsd, balance, valueUsd })
  const holdRow = <CoinRow label="You hold" value={`${formatQuantity(balance)} · ${formatUsd(valueUsd)}`} />

  if (averageBuyUsd === null || !profit) {
    return holdRow
  }

  return (
    <View className="gap-2 rounded-[18px] bg-secondary px-4 py-3.5">
      <View className="gap-1">
        <Text className="font-display text-[22px] leading-7" role="heading">
          You’re {profit.text}
        </Text>
        {profit.direction !== 'even' && Math.abs(profit.pct) >= 0.05 ? (
          <Text className="font-strong">{formatSinceBought(profit.pct)}</Text>
        ) : null}
      </View>
      <View>
        {holdRow}
        <CoinRow label="Average buy price" value={formatPrice(averageBuyUsd)} />
      </View>
    </View>
  )
}
