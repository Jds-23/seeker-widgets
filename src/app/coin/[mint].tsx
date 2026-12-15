import { useLocalSearchParams } from 'expo-router'

import { CoinFeature } from '@/features/coin/coin-feature'

export default function Coin() {
  const { amount, mint, trade } = useLocalSearchParams<'/coin/[mint]', { amount?: string; trade?: string }>()
  const openSide = trade === 'buy' || trade === 'sell' ? trade : undefined
  const sellPercent = amount === '25' || amount === '50' || amount === '100' ? BigInt(amount) : undefined

  return <CoinFeature key={mint} mintOrId={mint} openSide={openSide} sellPercent={sellPercent} />
}
