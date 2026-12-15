const PRICE_URL = 'https://pro-api.coingecko.com/api/v3/onchain/simple/networks/solana/token_price'

interface PriceResponse {
  data?: { attributes?: { token_prices?: Record<string, string | null> } }
}

export async function fetchPrices(mints: string[], apiKey: string) {
  const prices = new Map<string, number>()
  const response = await fetch(`${PRICE_URL}/${mints.join(',')}`, {
    headers: { accept: 'application/json', 'x-cg-pro-api-key': apiKey },
    redirect: 'manual',
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) {
    console.error(`CoinGecko answered ${response.status}`)
    await response.body?.cancel()
    return prices
  }

  const body = await response.json<PriceResponse | null>()
  const tokenPrices = body?.data?.attributes?.token_prices ?? {}
  for (const mint of mints) {
    const price = Number(tokenPrices[mint])
    if (Number.isFinite(price) && price > 0) {
      prices.set(mint, price)
    }
  }
  return prices
}
