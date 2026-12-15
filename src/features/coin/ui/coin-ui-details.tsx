import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Linking from 'expo-linking'
import { View } from 'react-native'

import { Text } from '@/components/ui/text'
import { AlertButton } from '@/features/alerts/alert-button'
import type { Coin, CoinSafety } from '@/features/coin/data-access/coingecko-coin'
import { useCoinChart, useCoinSafety } from '@/features/coin/data-access/use-coin'
import { CoinUiChart } from '@/features/coin/ui/coin-ui-chart'
import { CoinUiFromBanner } from '@/features/coin/ui/coin-ui-from'
import { CoinUiHolding } from '@/features/coin/ui/coin-ui-holding'
import { CoinUiLinks } from '@/features/coin/ui/coin-ui-links'
import { CoinRow } from '@/features/coin/ui/coin-ui-row'
import { formatAgeLong, formatCompactUsd, formatPrice, isYoungCoin } from '@/features/memes/util/format-meme'
import { type ValuePoint, WRAPPED_SOL_MINT } from '@/features/portfolio/data-access/coingecko-portfolio'
import { TokenLogo } from '@/features/portfolio/ui/portfolio-holding-row'
import { formatPct } from '@/features/portfolio/util/format-portfolio'
import { WhaleUiBigTrades } from '@/features/whales/ui/whale-ui-big-trades'
import { COINGECKO_API_URI } from '@/lib/widget-parts'

const HOUR_MS = 60 * 60 * 1000
// Same bar as the Trending widget's GeckoTerminal filter.
const GOOD_SCORE = 75
const MAX_TOP10_PCT = 50

function chartChange24h(points: ValuePoint[] = []) {
  const first = points[0]
  const last = points.at(-1)
  if (!first || !last || first.v <= 0 || last.t - first.t < 22 * HOUR_MS) {
    return null
  }
  return (last.v / first.v - 1) * 100
}

export function CoinUiDetails({ coin, ink, now }: { coin: Coin; ink: string; now: number }) {
  const { graduationPct, liquidityUsd, logoUrl, marketCapUsd, mint, poolCreatedAt, priceUsd, symbol, volume24hUsd } =
    coin
  const { account } = useMobileWallet()
  const isSol = mint === WRAPPED_SOL_MINT
  const isYoung = isYoungCoin(graduationPct, poolCreatedAt, now)
  const { data: dayPoints } = useCoinChart(mint, '1D', {
    enabled: !isYoung && coin.change24hPct === null,
    isNew: false,
  })
  const change24hPct = coin.change24hPct ?? chartChange24h(dayPoints)
  const price = priceUsd === null ? '—' : formatPrice(priceUsd)

  return (
    <>
      <CoinUiFromBanner />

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
          {marketCapUsd === null ? null : (
            <Text className="font-strong">{formatCompactUsd(marketCapUsd)} market cap</Text>
          )}
          {isSol ? null : <CoinVerdictChip mint={mint} />}
        </View>
        <TokenLogo
          className="size-23 border-4"
          key={logoUrl}
          symbol={symbol}
          textClassName="text-4xl"
          url={logoUrl ?? undefined}
        />
      </View>

      <CoinUiChart ageMs={isSol || poolCreatedAt === null ? null : now - poolCreatedAt} ink={ink} mint={mint} />

      <AlertButton coin={coin} />

      {graduationPct !== null && isYoung ? <CoinGraduation graduationPct={graduationPct} /> : null}

      {account ? <CoinUiHolding address={account.address} mint={mint} /> : null}

      {isSol || liquidityUsd === null ? null : <WhaleUiBigTrades liquidityUsd={liquidityUsd} mint={mint} />}

      {isSol ? null : <CoinUiLinks mint={mint} />}

      <View>
        {poolCreatedAt === null ? null : (
          <CoinRow label={isYoung ? 'Age' : 'Main pool age'} value={formatAgeLong(poolCreatedAt, now)} />
        )}
        {isSol ? null : <CoinHolders mint={mint} />}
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
          Powered by CoinGecko API · GeckoTerminal
        </Text>
      </View>
    </>
  )
}

function CoinHolders({ mint }: { mint: string }) {
  const { data, isLoading } = useCoinSafety(mint)
  const unknown = isLoading ? 'Checking…' : 'Unknown'

  return (
    <CoinRow label="Holders" value={data?.holderCount == null ? unknown : data.holderCount.toLocaleString('en-US')} />
  )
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

function getSafetyVerdict(data: CoinSafety | undefined, isLoading: boolean) {
  if (isLoading) {
    return 'Checking…'
  }
  const checks = [
    data?.canMint == null ? null : !data.canMint,
    data?.canFreeze == null ? null : !data.canFreeze,
    data?.top10Pct == null ? null : data.top10Pct <= MAX_TOP10_PCT,
    data?.score == null ? null : data.score >= GOOD_SCORE,
  ]
  const known = checks.filter((check) => check !== null)
  const warnings = known.filter((check) => !check).length
  const missing = checks.length - known.length
  if (known.length === 0) {
    return 'Couldn’t check'
  }
  const notChecked = missing > 0 ? ` · ${missing} not checked` : ''
  if (warnings > 0) {
    return `${warnings} ${warnings === 1 ? 'warning' : 'warnings'}${notChecked}`
  }
  return `Checks passed${notChecked} · not a guarantee`
}

function CoinVerdictChip({ mint }: { mint: string }) {
  const { data, isLoading } = useCoinSafety(mint)
  const verdict = getSafetyVerdict(data, isLoading)

  return (
    <View
      accessibilityLabel={`Safety check: ${verdict}. Details further down.`}
      accessibilityLiveRegion="polite"
      accessible
      className="self-start rounded-full border-2 border-foreground px-3 py-1"
    >
      <Text className="font-strong text-[13px]">{verdict}</Text>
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
          label={`Top 10 wallets hold (warning above ${MAX_TOP10_PCT}%)`}
          value={data?.top10Pct == null ? unknown : `${Math.round(data.top10Pct)}%`}
        />
        <CoinRow
          label={`Trust score (warning below ${GOOD_SCORE})`}
          value={data?.score == null ? unknown : `${Math.round(data.score)} of 100`}
        />
      </View>
    </View>
  )
}
