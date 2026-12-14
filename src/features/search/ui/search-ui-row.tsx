import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'

import { Text } from '@/components/ui/text'
import { formatCompactUsd } from '@/features/memes/util/format-meme'
import { WRAPPED_SOL_MINT } from '@/features/portfolio/data-access/coingecko-portfolio'
import { TokenLogo } from '@/features/portfolio/ui/portfolio-holding-row'
import type { SearchResult } from '@/features/search/data-access/coingecko-search'
import { ellipsify } from '@/features/wallet/util/ellipsify'

export function SearchUiRow({ result }: { result: SearchResult }) {
  const { liquidityUsd, logoUrl, marketCapUsd, mint, symbol } = result
  const address = ellipsify(mint, 4)
  const liquidity = liquidityUsd === null ? 'Unknown liquidity' : `${formatCompactUsd(liquidityUsd)} liquidity`
  const marketCap = marketCapUsd === null ? null : formatCompactUsd(marketCapUsd)
  const isSol = mint === WRAPPED_SOL_MINT

  return (
    <Link asChild href={{ params: { mint }, pathname: '/coin/[mint]' }}>
      <Pressable
        accessibilityLabel={`${symbol}, address ${address}, ${isSol ? '' : `market cap ${marketCap ?? 'unknown'}, `}${liquidity}`}
        className="min-h-16 flex-row items-center gap-3 border-t border-border px-1 py-1.5 active:bg-accent"
        role="button"
      >
        <TokenLogo key={logoUrl} symbol={symbol} url={logoUrl ?? undefined} />
        <View className="flex-1">
          <Text className="font-strong" numberOfLines={1}>
            {symbol}
          </Text>
          <Text className="text-[13px]" numberOfLines={1}>
            {address}
          </Text>
        </View>
        <View className="shrink items-end">
          {isSol ? null : <Text className="font-strong">{marketCap ?? '—'}</Text>}
          <Text className="text-right text-[13px]">{liquidity}</Text>
        </View>
      </Pressable>
    </Link>
  )
}
