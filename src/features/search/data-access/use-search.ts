import { isAddress } from '@solana/kit'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import { fetchCoin } from '@/features/coin/data-access/coingecko-coin'
import type { SearchTarget } from '@/features/search/util/parse-query'

import { findMintByPool, searchCoins } from './coingecko-search'

const DEBOUNCE_MS = 400
const MINUTE_MS = 60 * 1000

export function useAddressSearch(target: SearchTarget) {
  const address = target.kind === 'address' ? target.address : ''

  return useQuery({
    enabled: address !== '',
    queryFn: async ({ client }) => {
      const coin = isAddress(address) ? await fetchCoin(address) : null
      if (coin) {
        client.setQueryData(['coin', address], coin)
        return address
      }
      return await findMintByPool(address)
    },
    queryKey: ['search-address', address],
    retry: 1,
    staleTime: ({ state }) => (state.data ? MINUTE_MS : 0),
  })
}

export function useNameSearch(target: SearchTarget) {
  const name = target.kind === 'name' ? target.name : ''
  const [settledName, setSettledName] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setSettledName(name), DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [name])

  return useQuery({
    enabled: name !== '' && name === settledName,
    queryFn: () => searchCoins(name),
    queryKey: ['search-name', name],
    retry: 1,
    staleTime: MINUTE_MS,
  })
}
