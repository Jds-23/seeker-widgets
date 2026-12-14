import { View } from 'react-native'

import { Text } from '@/components/ui/text'
import { CoinRow } from '@/features/coin/ui/coin-ui-row'
import { formatCompactUsd } from '@/features/memes/util/format-meme'
import type { BigTrades } from '@/features/whales/data-access/coingecko-whales'
import { useBigTrades } from '@/features/whales/data-access/use-big-trades'

export function WhaleUiBigTrades({ liquidityUsd, mint }: { liquidityUsd: number; mint: string }) {
  const { data, isLoading } = useBigTrades(mint, liquidityUsd)
  const unknown = isLoading ? 'Checking…' : 'Not checked'

  return (
    <View className="gap-2">
      <Text className="font-display text-[19px] leading-6" role="heading">
        Big wallets, last hour
      </Text>
      {data ? (
        <BigTradesRows trades={data} />
      ) : (
        <View>
          <CoinRow label="Bought" value={unknown} />
          <CoinRow label="Sold" value={unknown} />
        </View>
      )}
    </View>
  )
}

function BigTradesRows({ trades }: { trades: BigTrades }) {
  const { boughtUsd, buyerCount, soldUsd, thresholdUsd, topBuyerProfitUsd } = trades
  if (buyerCount === 0 && soldUsd === 0) {
    return <Text className="text-[15px]">No big buys this hour</Text>
  }

  return (
    <>
      <View>
        <CoinRow
          label="Bought"
          value={buyerCount === 0 ? 'Nothing' : `${formatCompactUsd(boughtUsd)} by ${buyerCount}`}
        />
        <CoinRow label="Sold" value={soldUsd === 0 ? 'Nothing' : formatCompactUsd(soldUsd)} />
        {buyerCount === 0 ? null : <CoinRow label="Top buyer’s total profit" value={formatProfit(topBuyerProfitUsd)} />}
      </View>
      <Text className="text-[13px]">
        Trades of {formatCompactUsd(thresholdUsd)} or more, without known bots. Big wallets can sell at any time, and
        you’d be late to know.
      </Text>
    </>
  )
}

function formatProfit(value: number | null) {
  if (value === null) {
    return 'Not checked'
  }
  return `${value <= -0.5 ? '−' : ''}${formatCompactUsd(Math.abs(value))}`
}
