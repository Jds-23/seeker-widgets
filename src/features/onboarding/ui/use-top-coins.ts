import { useEffect } from 'react'

import { useTokenLogos } from '@/features/portfolio/data-access/use-token-logos'
import { useWalletPortfolio } from '@/features/portfolio/data-access/use-wallet-portfolio'

const MAX_COINS = 5
const RETRY_MS = 10_000

export function useTopCoins(address: string) {
  const { isFetching, isTracked, refetch, snapshot } = useWalletPortfolio(address)
  const coins = snapshot?.holdings.slice(0, MAX_COINS) ?? []
  const { data: logos } = useTokenLogos(coins.map((coin) => coin.tokenAddress))
  const shouldRetry = !snapshot && !isFetching

  useEffect(() => {
    if (!shouldRetry) {
      return
    }
    const timer = setTimeout(() => void refetch(), RETRY_MS)
    return () => clearTimeout(timer)
  }, [refetch, shouldRetry])

  return { coins, isTracked, logos, snapshot }
}
