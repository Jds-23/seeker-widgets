/**
 * Read-only proxy for the CoinGecko Pro endpoints the app uses. It adds the API key here, so the key
 * never ships in the app. The URL is public: the allowlist and cache protect the quota, and the per-IP limit
 * slows down sustained abuse.
 */
interface Env {
  COINGECKO_API_KEY: string
  JUPITER_API_KEY: string
  GLOBAL_RATE_LIMITER: RateLimit
  RATE_LIMITER: RateLimit
}

const UPSTREAM = 'https://pro-api.coingecko.com/api/v3'
const JUPITER_UPSTREAM = 'https://api.jup.ag/swap/v2'

const ADDRESS = '[1-9A-HJ-NP-Za-km-z]{32,44}'
const ADDRESS_PATTERN = new RegExp(`^${ADDRESS}$`)
const AMOUNT_PATTERN = /^[1-9]\d{0,19}$/
const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/
const WRAPPED_SOL = 'So11111111111111111111111111111111111111112'
const MAX_BODY_BYTES = 8 * 1024

/** Every path the app calls, the query params it may send, and how long (seconds) a successful answer is cached at the edge. */
const ROUTES: { params: string[]; path: RegExp; ttl: number }[] = [
  {
    params: ['networks', 'per_page', 'sort'],
    path: new RegExp(`^/onchain/wallets/${ADDRESS}/(balances|pnl)$`),
    ttl: 30,
  },
  {
    params: ['aggregate', 'include_empty_intervals', 'limit'],
    path: new RegExp(`^/onchain/networks/solana/tokens/${ADDRESS}/ohlcv/(day|hour)$`),
    ttl: 300,
  },
  {
    params: ['aggregate', 'include_empty_intervals', 'limit'],
    path: new RegExp(`^/onchain/networks/solana/tokens/${ADDRESS}/ohlcv/minute$`),
    ttl: 60,
  },
  { params: [], path: new RegExp(`^/onchain/networks/solana/tokens/${ADDRESS}/info$`), ttl: 600 },
  {
    params: ['cursor', 'trade_volume_in_usd_greater_than'],
    path: new RegExp(`^/onchain/networks/solana/tokens/${ADDRESS}/trades$`),
    ttl: 60,
  },
  // The endpoint takes up to 30 addresses.
  {
    params: ['include'],
    path: new RegExp(`^/onchain/networks/solana/tokens/multi/${ADDRESS}(,${ADDRESS}){0,29}$`),
    ttl: 60,
  },
  {
    params: [
      'checks',
      'dexes',
      'h24_volume_usd_min',
      'include',
      'networks',
      'pool_created_hour_max',
      'reserve_in_usd_min',
      'sort',
    ],
    path: /^\/onchain\/pools\/megafilter$/,
    ttl: 60,
  },
  { params: ['include', 'network', 'query'], path: /^\/onchain\/search\/pools$/, ttl: 60 },
  { params: ['category', 'per_page', 'vs_currency'], path: /^\/coins\/markets$/, ttl: 60 },
  { params: ['days', 'vs_currency'], path: /^\/coins\/solana\/market_chart$/, ttl: 120 },
  {
    params: ['community_data', 'developer_data', 'localization', 'market_data', 'sparkline', 'tickers'],
    path: /^\/coins\/[a-z0-9._-]+$/,
    ttl: 3600,
  },
  { params: ['coin_id', 'page', 'per_page', 'type'], path: /^\/news$/, ttl: 300 },
]

/** Errors are never cached. `no-store` is needed because Cloudflare caches some of them by default. */
function errorResponse(status: number, message: string, headers: Record<string, string> = {}) {
  return Response.json({ error: message }, { headers: { 'cache-control': 'no-store', ...headers }, status })
}

async function callUpstream(name: string, url: string, init: RequestInit, key: string, ttl?: number) {
  let upstream: Response
  try {
    upstream = await fetch(url, {
      ...init,
      // Following a redirect could send the key to another host.
      redirect: 'manual',
    })
  } catch {
    return errorResponse(502, `Could not reach ${name}`)
  }
  if (upstream.status >= 300 && upstream.status < 400) {
    return errorResponse(502, `Unexpected redirect from ${name}`)
  }

  // Cache at the edge only, so a refresh in the app is never answered from the phone's own cache.
  const headers = new Headers({
    'cache-control': 'no-store',
    'content-type': upstream.headers.get('content-type') ?? 'application/json',
  })
  if (upstream.ok) {
    if (ttl) {
      headers.set('cloudflare-cdn-cache-control', `max-age=${ttl}`)
    }
    return new Response(upstream.body, { headers, status: upstream.status })
  }

  const retryAfter = upstream.headers.get('retry-after')
  if (retryAfter) {
    headers.set('retry-after', retryAfter)
  }
  // An error could quote the key it rejected.
  const body = (await upstream.text()).replaceAll(key, '[redacted]')
  return new Response(body, { headers, status: upstream.status })
}

async function readBody(request: Request) {
  const decoder = new TextDecoder()
  let size = 0
  let text = ''
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength
    if (size > MAX_BODY_BYTES) {
      return null
    }
    text += decoder.decode(chunk, { stream: true })
  }
  return text + decoder.decode()
}

function jupiterOrder(params: URLSearchParams, env: Env) {
  const inputMint = params.get('inputMint') ?? ''
  const outputMint = params.get('outputMint') ?? ''
  const amount = params.get('amount') ?? ''
  const taker = params.get('taker')
  if (!ADDRESS_PATTERN.test(inputMint) || !ADDRESS_PATTERN.test(outputMint)) {
    return errorResponse(400, 'Invalid mint')
  }
  if ((inputMint === WRAPPED_SOL) === (outputMint === WRAPPED_SOL)) {
    return errorResponse(400, 'One mint must be SOL')
  }
  if (!AMOUNT_PATTERN.test(amount)) {
    return errorResponse(400, 'Invalid amount')
  }
  if (taker !== null && !ADDRESS_PATTERN.test(taker)) {
    return errorResponse(400, 'Invalid taker')
  }

  const query = new URLSearchParams({ inputMint, outputMint, amount, ...(taker && { taker }) })
  return callUpstream(
    'Jupiter',
    `${JUPITER_UPSTREAM}/order?${query}`,
    { headers: { accept: 'application/json', 'x-api-key': env.JUPITER_API_KEY } },
    env.JUPITER_API_KEY,
  )
}

async function jupiterExecute(request: Request, env: Env) {
  let body: { requestId?: unknown; signedTransaction?: unknown } | null
  try {
    const text = await readBody(request)
    if (text === null) {
      return errorResponse(413, 'Request body too large')
    }
    body = JSON.parse(text)
  } catch {
    return errorResponse(400, 'Invalid JSON')
  }

  const { requestId, signedTransaction } = body ?? {}
  if (typeof signedTransaction !== 'string' || !BASE64_PATTERN.test(signedTransaction)) {
    return errorResponse(400, 'Invalid signedTransaction')
  }
  if (typeof requestId !== 'string' || !requestId) {
    return errorResponse(400, 'Invalid requestId')
  }

  return callUpstream(
    'Jupiter',
    `${JUPITER_UPSTREAM}/execute`,
    {
      body: JSON.stringify({ requestId, signedTransaction }),
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'x-api-key': env.JUPITER_API_KEY,
      },
      method: 'POST',
    },
    env.JUPITER_API_KEY,
  )
}

export default {
  async fetch(request, env) {
    const { pathname, searchParams } = new URL(request.url)
    const isOrder = pathname === '/jup/order'
    const isExecute = pathname === '/jup/execute'
    const allow = isExecute ? 'POST' : 'GET'
    if (request.method !== allow) {
      return errorResponse(405, 'Method not allowed', { allow })
    }

    const route = ROUTES.find(({ path }) => path.test(pathname))
    if (!route && !isOrder && !isExecute) {
      return errorResponse(404, 'Not found')
    }
    const keys = [...searchParams.keys()]
    if (route && (keys.some((key) => !route.params.includes(key)) || new Set(keys).size !== keys.length)) {
      return errorResponse(400, 'Invalid query')
    }

    // Cached answers are served before the Worker runs, so only requests that reach CoinGecko count.
    const { success } = await env.RATE_LIMITER.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' })
    if (!success) {
      return errorResponse(429, 'Too many requests', { 'retry-after': '60' })
    }
    if (route && !(await env.GLOBAL_RATE_LIMITER.limit({ key: 'global' })).success) {
      return errorResponse(429, 'Too many requests', { 'retry-after': '60' })
    }

    if (isOrder) {
      return jupiterOrder(searchParams, env)
    }
    if (isExecute) {
      return jupiterExecute(request, env)
    }
    searchParams.sort()
    const query = searchParams.size ? `?${searchParams}` : ''
    return callUpstream(
      'CoinGecko',
      `${UPSTREAM}${pathname}${query}`,
      { headers: { accept: 'application/json', 'x-cg-pro-api-key': env.COINGECKO_API_KEY } },
      env.COINGECKO_API_KEY,
      route?.ttl,
    )
  },
} satisfies ExportedHandler<Env>
