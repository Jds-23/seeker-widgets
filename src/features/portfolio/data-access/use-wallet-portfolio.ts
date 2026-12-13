import { useQuery } from '@tanstack/react-query'

import { fetchPortfolio } from './coingecko-portfolio'
import { getCachedSnapshot, getWatchedAddress, useCachedSnapshot, useWatchedAddress } from './portfolio-store'
import { useTrackPortfolio } from './use-track-portfolio'

const PORTFOLIO_MAX_AGE_MS = 5 * 60 * 1000

function getCachedFor(address: string) {
  const snapshot = getCachedSnapshot()
  return snapshot?.address === address ? snapshot : undefined
}

export function useWalletPortfolio(address: string) {
  const isTracked = useWatchedAddress() === address
  const stored = useCachedSnapshot()
  const { mutateAsync } = useTrackPortfolio()

  const query = useQuery({
    initialData: () => getCachedFor(address),
    initialDataUpdatedAt: () => getCachedFor(address)?.updatedAt,
    queryFn: () => (getWatchedAddress() === address ? mutateAsync(address) : fetchPortfolio(address)),
    queryKey: ['wallet-portfolio', address],
    retry: (failures) => getWatchedAddress() !== address && failures < 2,
    staleTime: PORTFOLIO_MAX_AGE_MS,
  })

  const fetched = query.data
  const isStoredNewer = stored?.address === address && stored.updatedAt > (fetched?.updatedAt ?? 0)

  return {
    error: query.error,
    isFetching: query.isFetching,
    isTracked,
    refetch: query.refetch,
    snapshot: isStoredNewer ? stored : fetched,
  }
}
