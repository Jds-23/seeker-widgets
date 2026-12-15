import { useLocalSearchParams } from 'expo-router'

import { CoinFeature } from '@/features/coin/coin-feature'
import { CoinFromProvider, parseCoinFrom } from '@/features/coin/ui/coin-ui-from'

export default function Coin() {
  const { amount, from, mint, trade } = useLocalSearchParams<
    '/coin/[mint]',
    { amount?: string; from?: string; trade?: string }
  >()
  const openSide = trade === 'buy' || trade === 'sell' ? trade : undefined
  const sellPercent = amount === '25' || amount === '50' || amount === '100' ? BigInt(amount) : undefined

  return (
    <CoinFromProvider from={parseCoinFrom(from)}>
      <CoinFeature key={mint} mintOrId={mint} openSide={openSide} sellPercent={sellPercent} />
    </CoinFromProvider>
  )
}
