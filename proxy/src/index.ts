/**
 * Read-only proxy for the CoinGecko Pro endpoints the app uses. It adds the API key here, so the key
 * never ships in the app. The URL is public: the allowlist and cache protect the quota, and the per-IP limit
 * slows down sustained abuse.
 */
interface Env {
  COINGECKO_API_KEY: string
  RATE_LIMITER: RateLimit
}

const UPSTREAM = 'https://pro-api.coingecko.com/api/v3'

const ADDRESS = '[1-9A-HJ-NP-Za-km-z]{32,44}'

/** Every path the app calls, and how long (seconds) a successful answer is cached at the edge. */
const ROUTES: { path: RegExp; ttl: number }[] = [
  { path: new RegExp(`^/onchain/wallets/${ADDRESS}/(balances|pnl)$`), ttl: 30 },
  { path: new RegExp(`^/onchain/networks/solana/tokens/${ADDRESS}/ohlcv/(day|hour)$`), ttl: 300 },
  { path: new RegExp(`^/onchain/networks/solana/tokens/${ADDRESS}/info$`), ttl: 600 },
  // The endpoint takes up to 30 addresses.
  { path: new RegExp(`^/onchain/networks/solana/tokens/multi/${ADDRESS}(,${ADDRESS}){0,29}$`), ttl: 60 },
  { path: /^\/onchain\/pools\/megafilter$/, ttl: 60 },
  { path: /^\/coins\/markets$/, ttl: 60 },
  { path: /^\/coins\/solana\/market_chart$/, ttl: 120 },
  { path: /^\/news$/, ttl: 300 },
]

/** Errors are never cached. `no-store` is needed because Cloudflare caches some of them by default. */
function errorResponse(status: number, message: string, headers: Record<string, string> = {}) {
  return Response.json({ error: message }, { headers: { 'cache-control': 'no-store', ...headers }, status })
}

export default {
  async fetch(request, env) {
    if (request.method !== 'GET') {
      return errorResponse(405, 'Method not allowed', { allow: 'GET' })
    }

    const { pathname, search } = new URL(request.url)
    const route = ROUTES.find(({ path }) => path.test(pathname))
    if (!route) {
      return errorResponse(404, 'Not found')
    }

    // Cached answers are served before the Worker runs, so only requests that reach CoinGecko count.
    const { success } = await env.RATE_LIMITER.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' })
    if (!success) {
      return errorResponse(429, 'Too many requests', { 'retry-after': '60' })
    }

    let upstream: Response
    try {
      upstream = await fetch(`${UPSTREAM}${pathname}${search}`, {
        headers: { accept: 'application/json', 'x-cg-pro-api-key': env.COINGECKO_API_KEY },
        // Following a redirect could send the key to another host.
        redirect: 'manual',
      })
    } catch {
      return errorResponse(502, 'Could not reach CoinGecko')
    }
    if (upstream.status >= 300 && upstream.status < 400) {
      return errorResponse(502, 'Unexpected redirect from CoinGecko')
    }

    const headers = new Headers({ 'content-type': upstream.headers.get('content-type') ?? 'application/json' })
    if (upstream.ok) {
      // Cache at the edge only, so a refresh in the app is never answered from the phone's own cache.
      headers.set('cache-control', 'no-store')
      headers.set('cloudflare-cdn-cache-control', `max-age=${route.ttl}`)
      return new Response(upstream.body, { headers, status: upstream.status })
    }

    headers.set('cache-control', 'no-store')
    const retryAfter = upstream.headers.get('retry-after')
    if (retryAfter) {
      headers.set('retry-after', retryAfter)
    }
    // An error could quote the key it rejected.
    const body = (await upstream.text()).replaceAll(env.COINGECKO_API_KEY, '[redacted]')
    return new Response(body, { headers, status: upstream.status })
  },
} satisfies ExportedHandler<Env>
