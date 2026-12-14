import { useQuery } from '@tanstack/react-query'

import type { ChartRange } from '@/features/portfolio/data-access/portfolio-store'

import { fetchCoin, fetchCoinChart, fetchCoinSafety, resolveMint } from './coingecko-coin'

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

export function useCoinChart(mint: string, range: ChartRange) {
  return useQuery({
    queryFn: () => fetchCoinChart(mint, range),
    queryKey: ['coin-chart', mint, range],
    retry: 1,
    staleTime: 5 * MINUTE_MS,
  })
}
