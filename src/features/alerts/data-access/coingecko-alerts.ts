import { coingeckoGet } from '@/lib/coingecko'
import { refreshLogos } from '@/lib/logos'

import { type AlertPrices, getAlerts, setCachedPrices } from './alert-store'

interface TokensResponse {
  data: { attributes: { address: string; image_url: string | null; price_usd: string | null } }[]
}

export async function refreshAlertPrices() {
  const mints = [...new Set(getAlerts().map(({ mint }) => mint))]
  if (mints.length === 0) {
    return
  }
  const { data } = await coingeckoGet<TokensResponse>(`/onchain/networks/solana/tokens/multi/${mints.join(',')}`)
  const prices: AlertPrices = {}
  const imageUrls: Record<string, string> = {}
  for (const { attributes } of data) {
    const price = Number(attributes.price_usd)
    if (Number.isFinite(price) && price > 0) {
      prices[attributes.address] = price
    }
    if (attributes.image_url?.startsWith('https://')) {
      imageUrls[attributes.address] = attributes.image_url
    }
  }
  setCachedPrices(prices)
  await refreshLogos(
    'alerts',
    mints.map((mint) => ({ id: mint, imageUrl: imageUrls[mint] ?? null })),
  )
}
