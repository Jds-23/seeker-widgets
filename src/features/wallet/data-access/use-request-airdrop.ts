import { type Address, lamports, type RequestAirdropApi, type Rpc, type Signature } from '@solana/kit'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'

export const AIRDROP_LAMPORTS = 1_000_000_000n // 1 SOL
export const WEB_FAUCET_URL = 'https://faucet.solana.com'

const POLL_INTERVAL_MS = 1_000
const POLL_TIMEOUT_MS = 30_000

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function useRequestAirdrop(address: Address) {
  const { client, cluster } = useAppCluster()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (): Promise<Signature> => {
      // The client is typed for any cluster; requestAirdrop only exists on devnet/testnet/localnet (caller hides it on mainnet).
      const airdropRpc = client.rpc as unknown as Rpc<RequestAirdropApi>
      let signature: Signature
      try {
        signature = await airdropRpc.requestAirdrop(address, lamports(AIRDROP_LAMPORTS)).send()
      } catch (error) {
        // Public devnet/testnet RPCs answer HTTP 410 because their faucet is closed; Kit drops the response body.
        if (error instanceof Error && error.message.includes('(410)')) {
          throw new Error(`The RPC faucet is closed on this cluster. Request test SOL at ${WEB_FAUCET_URL}`)
        }
        throw error
      }

      // Poll until the airdrop transaction is confirmed so the refreshed balance includes it.
      const deadline = Date.now() + POLL_TIMEOUT_MS
      while (Date.now() < deadline) {
        const { value } = await client.rpc.getSignatureStatuses([signature]).send()
        const status = value[0]
        if (status?.err) {
          throw new Error('Airdrop transaction failed')
        }
        if (status?.confirmationStatus === 'confirmed' || status?.confirmationStatus === 'finalized') {
          return signature
        }
        await sleep(POLL_INTERVAL_MS)
      }
      throw new Error('Airdrop sent but not confirmed within 30s. Refresh the balance in a moment.')
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ['get-balance', cluster.id, cluster.url, address] })
    },
  })
}
