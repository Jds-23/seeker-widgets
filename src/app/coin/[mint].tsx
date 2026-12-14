import { useLocalSearchParams } from 'expo-router'

import { CoinFeature } from '@/features/coin/coin-feature'

export default function Coin() {
  const { mint } = useLocalSearchParams<'/coin/[mint]'>()

  return <CoinFeature key={mint} mintOrId={mint} />
}
