import { useLocalSearchParams } from 'expo-router'

import { CoinFeature } from '@/features/coin/coin-feature'

export default function Coin() {
  const { mint, trade } = useLocalSearchParams<'/coin/[mint]', { trade?: string }>()
  const openSide = trade === 'buy' || trade === 'sell' ? trade : undefined

  return <CoinFeature key={mint} mintOrId={mint} openSide={openSide} />
}
