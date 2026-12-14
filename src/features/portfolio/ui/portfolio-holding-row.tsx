import { Link } from 'expo-router'
import { useState } from 'react'
import { Image, Pressable, View } from 'react-native'

import { Text } from '@/components/ui/text'
import type { PortfolioHolding } from '@/features/portfolio/data-access/coingecko-portfolio'
import { formatChangeToday, formatQuantity, formatUsd } from '@/features/portfolio/util/format-portfolio'
import { getProfit } from '@/features/portfolio/util/get-profit'
import { CHANGE_COLORS } from '@/lib/look'
import { cn } from '@/lib/utils'

function getMove(holding: PortfolioHolding) {
  const profit = getProfit(holding)
  if (profit) {
    return { direction: profit.direction, text: profit.text.replace(/^./, (letter) => letter.toUpperCase()) }
  }
  const { change24hPct } = holding
  if (change24hPct === null) {
    return { direction: 'even', text: '—' } as const
  }
  const direction = Math.abs(change24hPct) < 0.05 ? 'even' : change24hPct > 0 ? 'up' : 'down'
  return { direction, text: formatChangeToday(change24hPct) } as const
}

export function PortfolioHoldingRow({ holding, logoUrl }: { holding: PortfolioHolding; logoUrl?: string }) {
  const { balance, symbol, tokenAddress, valueUsd } = holding
  const { direction, text } = getMove(holding)

  return (
    <Link asChild href={{ params: { mint: tokenAddress }, pathname: '/coin/[mint]' }}>
      <Pressable
        className="min-h-16 flex-row items-center gap-3 border-t border-border px-1 py-1.5 active:bg-accent"
        role="button"
      >
        <TokenLogo key={logoUrl} symbol={symbol} url={logoUrl} />
        <View className="flex-1">
          <Text className="font-strong" numberOfLines={1}>
            {symbol}
          </Text>
          <Text className="text-[13px]" numberOfLines={1}>
            {formatQuantity(balance)}
          </Text>
        </View>
        <View className="items-end">
          <Text className="font-strong">{formatUsd(valueUsd)}</Text>
          <Text
            className="text-[13px]"
            style={direction === 'even' ? undefined : { color: CHANGE_COLORS.wallet[direction] }}
          >
            {text}
          </Text>
        </View>
      </Pressable>
    </Link>
  )
}

export function PortfolioOtherRow({ valueUsd }: { valueUsd: number }) {
  return (
    <View accessible className="min-h-16 flex-row items-center gap-3 border-t border-border px-1 py-1.5">
      <View className="flex-1">
        <Text className="font-strong">Other</Text>
        <Text className="text-[13px]">Smaller holdings</Text>
      </View>
      <Text className="font-strong">{formatUsd(valueUsd)}</Text>
    </View>
  )
}

export function TokenLogo({
  className,
  symbol,
  textClassName,
  url,
}: {
  className?: string
  symbol: string
  textClassName?: string
  url?: string
}) {
  const [failed, setFailed] = useState(false)

  return (
    <View
      className={cn(
        'size-11 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-secondary',
        className,
      )}
    >
      {url && !failed ? (
        <Image
          className="size-full rounded-full"
          onError={() => setFailed(true)}
          source={{ headers: { 'User-Agent': 'tape/1.0' }, uri: url }}
        />
      ) : (
        <Text className={cn('font-strong text-lg', textClassName)} maxFontSizeMultiplier={1.2}>
          {(Array.from(symbol.replace(/^\$/, ''))[0] ?? '?').toUpperCase()}
        </Text>
      )}
    </View>
  )
}
