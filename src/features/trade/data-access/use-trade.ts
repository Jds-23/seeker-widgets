import { address as toAddress } from '@solana/kit'
import { queryOptions, skipToken, useQuery, useQueryClient } from '@tanstack/react-query'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import type { SolanaClient } from '@/features/cluster/data-access/create-solana-client'
import { WRAPPED_SOL_MINT } from '@/features/portfolio/data-access/coingecko-portfolio'
import { getWatchedAddress } from '@/features/portfolio/data-access/portfolio-store'
import { useTrackPortfolio } from '@/features/portfolio/data-access/use-track-portfolio'
import { withTimeout } from '@/lib/with-timeout'

import { fetchOrder, JupiterError, type OrderRequest } from './jupiter'

export const QUOTE_MAX_AGE_MS = 15 * 1000
export const BALANCE_KEY = 'trade-balance'
export const ORDER_KEY = 'trade-order'

const BALANCE_TIMEOUT_MS = 15 * 1000
const CACHED_PORTFOLIO_MS = 35 * 1000

async function fetchBalance(rpc: SolanaClient['rpc'], owner: string, mint: string, abortSignal: AbortSignal) {
  if (mint === WRAPPED_SOL_MINT) {
    const { value } = await rpc.getBalance(toAddress(owner), { commitment: 'confirmed' }).send({ abortSignal })
    return { amount: value as bigint, decimals: 9 }
  }
  const { value } = await rpc
    .getTokenAccountsByOwner(
      toAddress(owner),
      { mint: toAddress(mint) },
      { commitment: 'confirmed', encoding: 'jsonParsed' },
    )
    .send({ abortSignal })
  return value
    .map(({ account }) => account.data.parsed.info.tokenAmount)
    .map(({ amount, decimals }) => ({ amount: BigInt(amount), decimals }))
    .reduce<{ amount: bigint; decimals: number | null }>(
      (largest, balance) => (balance.amount > largest.amount ? balance : largest),
      { amount: 0n, decimals: null },
    )
}

export function useBalance(owner: string | undefined, mint: string) {
  const { client, cluster } = useAppCluster()

  return useQuery({
    queryFn: owner
      ? () => withTimeout(BALANCE_TIMEOUT_MS, (signal) => fetchBalance(client.rpc, owner, mint, signal))
      : skipToken,
    queryKey: [BALANCE_KEY, cluster.id, cluster.url, owner, mint],
    retry: 1,
  })
}

export function orderOptions(request: OrderRequest) {
  return queryOptions({
    gcTime: 0,
    queryFn: () => fetchOrder(request),
    queryKey: [ORDER_KEY, request.inputMint, request.outputMint, String(request.amount), request.taker],
    retry: (failures, error) => failures < 1 && !(error instanceof JupiterError && error.status < 500),
  })
}

export function useOrder(request: OrderRequest, { isIdle, isReady }: { isIdle: boolean; isReady: boolean }) {
  return useQuery({
    ...orderOptions(request),
    enabled: isReady && request.amount > 0n,
    refetchInterval: ({ state }) => (isIdle && !state.error ? QUOTE_MAX_AGE_MS : false),
  })
}

export function useRefreshAfterSwap(address: string) {
  const queryClient = useQueryClient()
  const { mutate } = useTrackPortfolio()

  function refresh() {
    void queryClient.invalidateQueries({ queryKey: [BALANCE_KEY] })
    void queryClient.invalidateQueries({ queryKey: ['get-transaction-signatures'] })
    if (getWatchedAddress() === address) {
      mutate(address)
    } else {
      void queryClient.invalidateQueries({ queryKey: ['wallet-portfolio', address] })
    }
  }

  return () => {
    refresh()
    setTimeout(refresh, CACHED_PORTFOLIO_MS)
  }
}
