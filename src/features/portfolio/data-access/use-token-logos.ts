import { useQuery } from '@tanstack/react-query'

import { coingeckoGet } from '@/lib/coingecko'

const MAX_MINTS = 30
const LOGO_MAX_AGE_MS = 24 * 60 * 60 * 1000

interface TokensResponse {
  data: { attributes: { address: string; image_url: string | null } }[]
}

export function useTokenLogos(mints: string[]) {
  const addresses = [...new Set(mints)].sort().slice(0, MAX_MINTS).join(',')

  return useQuery({
    enabled: addresses.length > 0,
    gcTime: LOGO_MAX_AGE_MS,
    queryFn: async (): Promise<Record<string, string>> => {
      const response = await coingeckoGet<TokensResponse>(`/onchain/networks/solana/tokens/multi/${addresses}`)
      return Object.fromEntries(
        response.data.flatMap(({ attributes: { address, image_url: url } }) =>
          url?.startsWith('https://') ? [[address, url]] : [],
        ),
      )
    },
    queryKey: ['token-logos', addresses],
    staleTime: LOGO_MAX_AGE_MS,
  })
}
