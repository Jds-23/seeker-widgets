import { useState } from 'react'
import { Image, View } from 'react-native'

import { Text } from '@/components/ui/text'
import type { PortfolioHolding } from '@/features/portfolio/data-access/coingecko-portfolio'
import { formatPct, formatQuantity, formatUsd } from '@/features/portfolio/util/format-portfolio'
import { CHANGE_COLORS } from '@/lib/look'

export function PortfolioHoldingRow({ holding, logoUrl }: { holding: PortfolioHolding; logoUrl?: string }) {
  const { balance, change24hPct, symbol, valueUsd } = holding

  return (
    <View accessible className="min-h-16 flex-row items-center gap-3 border-t border-border px-1 py-1.5">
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
          style={change24hPct ? { color: CHANGE_COLORS.wallet[change24hPct > 0 ? 'up' : 'down'] } : undefined}
        >
          {formatPct(change24hPct)}
        </Text>
      </View>
    </View>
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

function TokenLogo({ symbol, url }: { symbol: string; url?: string }) {
  const [failed, setFailed] = useState(false)

  return (
    <View className="size-11 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-secondary">
      {url && !failed ? (
        <Image
          className="size-full rounded-full"
          onError={() => setFailed(true)}
          source={{ headers: { 'User-Agent': 'tape/1.0' }, uri: url }}
        />
      ) : (
        <Text className="font-strong text-lg" maxFontSizeMultiplier={1.2}>
          {(Array.from(symbol.replace(/^\$/, ''))[0] ?? '?').toUpperCase()}
        </Text>
      )}
    </View>
  )
}
