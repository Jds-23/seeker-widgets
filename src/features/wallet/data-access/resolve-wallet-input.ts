import { normalizeSkrName, resolveSkrDomain, type SkrDomain } from '@solana-mobile/skr-domain'
import { isAddress } from '@solana/kit'

import { mainnetRpc } from '@/features/wallet/data-access/mainnet-rpc'

export interface WalletTarget {
  address: string
  label: string | null
}

export function isSkrInput(text: string) {
  return /^.+\.skr$/i.test(text.trim())
}

export async function resolveWalletInput(text: string): Promise<WalletTarget> {
  const input = text.trim()
  if (isAddress(input)) {
    return { address: input, label: null }
  }
  if (!isSkrInput(input)) {
    throw new Error('Enter a Solana address or a name.skr')
  }

  let name: string
  try {
    name = `${normalizeSkrName(input)}.skr`
  } catch {
    throw new Error('That isn’t a valid .skr name')
  }

  let domain: SkrDomain | null
  try {
    domain = await resolveSkrDomain(mainnetRpc, name)
  } catch {
    throw new Error('Could not look up that name. Check your internet and try again.')
  }
  if (!domain) {
    throw new Error(`No wallet owns ${name}`)
  }
  return { address: domain.owner, label: name }
}
