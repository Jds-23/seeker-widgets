const COINGECKO_URL = 'https://pro-api.coingecko.com/api/v3'

/** GET a CoinGecko Pro endpoint. `path` starts after `/api/v3`, e.g. `/onchain/networks/solana/...`. */
export async function coingeckoGet<T>(path: string): Promise<T> {
  const apiKey = process.env.EXPO_PUBLIC_COINGECKO_API_KEY
  if (!apiKey) {
    throw new Error('Missing EXPO_PUBLIC_COINGECKO_API_KEY in .env')
  }

  const response = await fetch(`${COINGECKO_URL}${path}`, {
    headers: { accept: 'application/json', 'x-cg-pro-api-key': apiKey },
  })

  if (response.status === 401 || response.status === 403) {
    throw new Error('CoinGecko rejected the API key')
  }
  if (response.status === 429) {
    throw new Error('CoinGecko rate limit hit, try again in a minute')
  }
  if (!response.ok) {
    throw new Error(`CoinGecko request failed (${response.status})`)
  }

  return (await response.json()) as T
}
