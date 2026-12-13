/**
 * GET a CoinGecko Pro endpoint through the Worker in `proxy/`, which holds the API key. The Worker only
 * allows known paths, so add new ones to its `ROUTES` too. `path` starts after `/api/v3`, e.g. `/news`.
 */
export async function coingeckoGet<T>(path: string): Promise<T> {
  const proxyUrl = process.env.EXPO_PUBLIC_COINGECKO_PROXY_URL
  if (!proxyUrl) {
    throw new Error('Missing EXPO_PUBLIC_COINGECKO_PROXY_URL in .env')
  }

  const response = await fetch(`${proxyUrl}${path}`, { headers: { accept: 'application/json' } })

  if (response.status === 401 || response.status === 403) {
    throw new Error('CoinGecko rejected the API key set on the proxy')
  }
  if (response.status === 429) {
    throw new Error('Rate limit hit, try again in a minute')
  }
  if (!response.ok) {
    throw new Error(`CoinGecko request failed (${response.status})`)
  }

  return (await response.json()) as T
}
