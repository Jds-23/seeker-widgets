import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Linking from 'expo-linking'
import { View } from 'react-native'

import { Text } from '@/components/ui/text'
import type { Coin } from '@/features/coin/data-access/coingecko-coin'
import { useCoinChart, useCoinSafety } from '@/features/coin/data-access/use-coin'
import { CoinUiChart } from '@/features/coin/ui/coin-ui-chart'
import { formatAgeLong, formatCompactUsd, formatPrice } from '@/features/memes/util/format-meme'
import { type ValuePoint, WRAPPED_SOL_MINT } from '@/features/portfolio/data-access/coingecko-portfolio'
import { useCachedSnapshot } from '@/features/portfolio/data-access/portfolio-store'
import { TokenLogo } from '@/features/portfolio/ui/portfolio-holding-row'
import { formatPct, formatQuantity, formatUsd } from '@/features/portfolio/util/format-portfolio'

const COINGECKO_API_URI = 'https://www.coingecko.com/en/api'
const HOUR_MS = 60 * 60 * 1000

function chartChange24h(points: ValuePoint[] = []) {
  const first = points[0]
  const last = points.at(-1)
  if (!first || !last || first.v <= 0 || last.t - first.t < 22 * HOUR_MS) {
    return null
  }
  return (last.v / first.v - 1) * 100
}

export function CoinUiDetails({ coin, ink, now }: { coin: Coin; ink: string; now: number }) {
  const { graduationPct, liquidityUsd, logoUrl, mint, poolCreatedAt, priceUsd, symbol, volume24hUsd } = coin
  const { data: dayPoints } = useCoinChart(mint, '1D')
  const change24hPct = coin.change24hPct ?? chartChange24h(dayPoints)
  const holding = useHolding(mint)
  const isSol = mint === WRAPPED_SOL_MINT
  const isLaunching = graduationPct !== null && graduationPct < 100
  const isNew = poolCreatedAt !== null && now - poolCreatedAt < 24 * HOUR_MS
  const isYoung = isLaunching || isNew
  const price = priceUsd === null ? '—' : formatPrice(priceUsd)

  return (
    <>
      <View className="flex-row items-center gap-3">
        <View className="flex-1 gap-1.5">
          <Text
            adjustsFontSizeToFit
            className={isYoung ? 'font-display text-[32px] leading-10' : 'font-display text-[46px] leading-[52px]'}
            numberOfLines={1}
            role="heading"
          >
            {isYoung ? symbol : formatPct(change24hPct)}
          </Text>
          <Text className="font-strong">{isYoung ? price : `${symbol} ${price}`}</Text>
        </View>
        <TokenLogo
          className="size-23 border-4"
          key={logoUrl}
          symbol={symbol}
          textClassName="text-4xl"
          url={logoUrl ?? undefined}
        />
      </View>

      <CoinUiChart ink={ink} isNew={isNew} mint={mint} />

      {graduationPct !== null && isYoung ? <CoinGraduation graduationPct={graduationPct} /> : null}

      <View>
        {holding ? (
          <CoinRow label="You hold" value={`${formatQuantity(holding.balance)} · ${formatUsd(holding.valueUsd)}`} />
        ) : null}
        {poolCreatedAt === null ? null : (
          <CoinRow label={isYoung ? 'Age' : 'Main pool age'} value={formatAgeLong(poolCreatedAt, now)} />
        )}
        <CoinRow label="24h volume" value={volume24hUsd === null ? 'Unknown' : formatCompactUsd(volume24hUsd)} />
        {isSol ? null : (
          <CoinRow label="Liquidity" value={liquidityUsd === null ? 'Unknown' : formatCompactUsd(liquidityUsd)} />
        )}
      </View>

      {isSol ? null : <CoinSafetyCheck mint={mint} />}

      <View>
        {isSol ? null : <Text className="text-[13px]">Passing these checks doesn’t make a coin safe.</Text>}
        <Text
          className="min-h-11 py-2 text-[13px] underline"
          onPress={() => void Linking.openURL(COINGECKO_API_URI)}
          role="link"
        >
          Data provided by CoinGecko and GeckoTerminal
        </Text>
      </View>
    </>
  )
}

function useHolding(mint: string) {
  const { account } = useMobileWallet()
  const snapshot = useCachedSnapshot()
  if (!account || snapshot?.address !== account.address) {
    return null
  }
  const matches = (snapshot.holdings ?? snapshot.top).filter((holding) => holding.tokenAddress === mint)
  return matches.length === 0
    ? null
    : {
        balance: matches.reduce((sum, { balance }) => sum + balance, 0),
        valueUsd: matches.reduce((sum, { valueUsd }) => sum + valueUsd, 0),
      }
}

function CoinGraduation({ graduationPct }: { graduationPct: number }) {
  const rounded = Math.floor(graduationPct)

  return (
    <View className="gap-1.5">
      <Text className="font-strong">{graduationPct >= 100 ? 'Graduated' : `${rounded}% of the way to graduating`}</Text>
      <View
        accessibilityLabel="Graduation progress"
        accessibilityRole="progressbar"
        accessibilityValue={{ max: 100, min: 0, now: rounded }}
        accessible
        className="h-4 rounded-[9px] border-2 border-foreground p-0.5"
      >
        <View className="h-full rounded-md bg-foreground" style={{ width: `${graduationPct}%` }} />
      </View>
    </View>
  )
}

function CoinSafetyCheck({ mint }: { mint: string }) {
  const { data, isLoading } = useCoinSafety(mint)
  const unknown = isLoading ? 'Checking…' : 'Not checked'
  const yesNo = (value: boolean | null | undefined) => (value == null ? unknown : value ? 'Yes' : 'No')

  return (
    <View className="gap-2">
      <Text className="font-display text-[19px] leading-6" role="heading">
        Safety check
      </Text>
      <View>
        <CoinRow label="More can be minted" value={yesNo(data?.canMint)} />
        <CoinRow label="Can freeze your coins" value={yesNo(data?.canFreeze)} />
        <CoinRow
          label="Top 10 wallets hold"
          value={data?.top10Pct == null ? unknown : `${Math.round(data.top10Pct)}%`}
        />
        <CoinRow label="Trust score" value={data?.score == null ? unknown : `${Math.round(data.score)} of 100`} />
      </View>
    </View>
  )
}

export function CoinRow({ label, value }: { label: string; value: string }) {
  return (
    <View accessible className="flex-row justify-between gap-3 border-t border-border py-2.5">
      <Text className="shrink text-[15px]">{label}</Text>
      <Text className="shrink text-right font-strong text-[15px]">{value}</Text>
    </View>
  )
}
