import { isAddress } from '@solana/kit'

import { WRAPPED_SOL_MINT } from '@/features/portfolio/data-access/coingecko-portfolio'
import { isSkrInput } from '@/features/wallet/data-access/resolve-wallet-input'

const MAX_LENGTH = 300
const MIN_NAME_LENGTH = 2
const CHAIN_LINK =
  /(?:dexscreener|geckoterminal)\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?([\w-]+)\/(?:pools\/|tokens\/)?([0-9a-z]+)/gi
const ADDRESS_LIKE = /^[1-9A-Za-z]{32,44}$/
const OTHER_CHAIN_ADDRESS = /^0x[0-9a-f]{40,64}$/i

export const CASH_MINTS = new Set([
  WRAPPED_SOL_MINT,
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
])

export type SearchTarget =
  | { address: string; kind: 'address' }
  | { kind: 'name'; name: string }
  | { kind: 'none' }
  | { kind: 'short' }
  | { kind: 'skr'; name: string }

function findAddress(text: string) {
  const links = [...text.matchAll(CHAIN_LINK)]
  const words = text.replace(CHAIN_LINK, ' ').match(/[0-9A-Za-z]+/g) ?? []
  const addresses = words.filter((word) => isAddress(word))
  const linked = links.find(([, chain, path]) => chain.toLowerCase() === 'solana' && ADDRESS_LIKE.test(path))?.[2]

  return {
    address:
      addresses.find((address) => !CASH_MINTS.has(address)) ??
      linked ??
      addresses[0] ??
      words.find((word) => ADDRESS_LIKE.test(word)),
    isOther: links.length > 0 || text.includes('://') || words.some((word) => OTHER_CHAIN_ADDRESS.test(word)),
  }
}

export function limitQuery(text: string) {
  return text.length > MAX_LENGTH ? (findAddress(text).address ?? text.trim().slice(0, MAX_LENGTH)) : text
}

export function parseQuery(text: string): SearchTarget {
  const { address, isOther } = findAddress(text)
  if (address) {
    return { address, kind: 'address' }
  }
  if (isOther) {
    return { kind: 'none' }
  }
  const skrName = text.trim().split(/\s+/).find(isSkrInput)
  if (skrName) {
    return { kind: 'skr', name: skrName.toLowerCase() }
  }
  const name = text.trim().replace(/^\$/, '').trim().toLowerCase()
  return name.length < MIN_NAME_LENGTH ? { kind: 'short' } : { kind: 'name', name }
}
