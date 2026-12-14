import { useQuery } from '@tanstack/react-query'

import { type CoinChartRange, fetchCoin, fetchCoinChart, fetchCoinSafety, resolveMint } from './coingecko-coin'

const MINUTE_MS = 60 * 1000

export function useCoinMint(mintOrId: string) {
  return useQuery({
    queryFn: () => resolveMint(mintOrId),
    queryKey: ['coin-mint', mintOrId],
    retry: 1,
    staleTime: Number.POSITIVE_INFINITY,
  })
}

export function useCoin(mint: string) {
  return useQuery({
    queryFn: () => fetchCoin(mint),
    queryKey: ['coin', mint],
    retry: 1,
    staleTime: MINUTE_MS,
  })
}

export function useCoinSafety(mint: string) {
  return useQuery({
    queryFn: () => fetchCoinSafety(mint),
    queryKey: ['coin-safety', mint],
    retry: 1,
    staleTime: 10 * MINUTE_MS,
  })
}

export function useCoinChart(
  mint: string,
  range: CoinChartRange,
  { enabled = true, isNew }: { enabled?: boolean; isNew: boolean },
) {
  return useQuery({
    enabled,
    queryFn: () => fetchCoinChart(mint, range, isNew),
    queryKey: ['coin-chart', mint, range, isNew],
    retry: 1,
    staleTime: range === '1H' ? MINUTE_MS : 5 * MINUTE_MS,
  })
}
