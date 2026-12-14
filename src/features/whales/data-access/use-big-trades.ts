import { useQuery } from '@tanstack/react-query'

import { fetchBigTrades } from './coingecko-whales'

export function useBigTrades(mint: string, liquidityUsd: number) {
  return useQuery({
    queryFn: () => fetchBigTrades(mint, liquidityUsd, Date.now()),
    queryKey: ['big-trades', mint],
    retry: 1,
    staleTime: 60 * 1000,
  })
}
