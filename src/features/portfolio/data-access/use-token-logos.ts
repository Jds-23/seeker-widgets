import { useQuery } from '@tanstack/react-query'

import { fetchTokenLogos } from './coingecko-portfolio'

const MAX_MINTS = 30
const LOGO_MAX_AGE_MS = 24 * 60 * 60 * 1000

export function useTokenLogos(mints: string[]) {
  const addresses = [...new Set(mints)].sort().slice(0, MAX_MINTS)

  return useQuery({
    enabled: addresses.length > 0,
    gcTime: LOGO_MAX_AGE_MS,
    queryFn: () => fetchTokenLogos(addresses),
    queryKey: ['token-logos', addresses.join(',')],
    staleTime: LOGO_MAX_AGE_MS,
  })
}
