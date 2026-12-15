import { formatPrice } from './format-price'
import { getGoogleAuth, type GoogleAuth } from './google-auth'
import { fetchPrices } from './prices'
import { sendFcm } from './push'
import type { Env } from './types'
import { MINT_PATTERN, TOKEN_PATTERN } from './validate'
import { fetchTokens, findWhaleBuy } from './whales'

const MINUTE_MS = 60 * 1000
const HOUR_MS = 60 * MINUTE_MS
const WATCH_MAX_AGE_MS = 7 * 24 * HOUR_MS
const MAX_MINTS_PER_TOKEN = 30
const MAX_WATCHED_MINTS = 200
const PRICE_CHUNK = 30
const PRICE_WINDOW_MS = 5 * MINUTE_MS
const MIN_PRICE_SPAN_MS = MINUTE_MS
const RUG_RATIO = 0.7
// The drop must show in this many samples in a row (one per 30 s alarm), so one bad quote on a thin coin can't fire it.
const RUG_CONFIRM_SAMPLES = 2
const RESEND_MS = HOUR_MS
const WHALE_INTERVAL_MS = 10 * MINUTE_MS
const WHALE_MINTS_PER_RUN = 20
const MAX_PUSHES_PER_RUN = 40
const PUSH_CONCURRENCY = 5

type Kind = 'rug' | 'whale'

interface Hit {
  kind: Kind
  mint: string
  price: number
  title: string
  message: string
}

interface Push extends Hit {
  token: string
}

export function createWatchTables(sql: SqlStorage) {
  sql.exec(`CREATE TABLE IF NOT EXISTS watches (
    token TEXT NOT NULL,
    mint TEXT NOT NULL,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (token, mint)
  )`)
  sql.exec('CREATE INDEX IF NOT EXISTS watches_mint ON watches (mint)')
  sql.exec(`CREATE TABLE IF NOT EXISTS watch_prices (
    mint TEXT NOT NULL,
    at INTEGER NOT NULL,
    price REAL NOT NULL
  )`)
  sql.exec('CREATE INDEX IF NOT EXISTS watch_prices_mint ON watch_prices (mint, at)')
  sql.exec(`CREATE TABLE IF NOT EXISTS watch_sent (
    token TEXT NOT NULL,
    mint TEXT NOT NULL,
    kind TEXT NOT NULL,
    at INTEGER NOT NULL,
    PRIMARY KEY (token, mint, kind)
  )`)
  sql.exec('CREATE TABLE IF NOT EXISTS watch_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)')
}

export function parseWatch(body: Record<string, unknown>): { token: string; mints: string[] } | string {
  const { token, mints } = body
  if (typeof token !== 'string' || !TOKEN_PATTERN.test(token)) {
    return 'Invalid token'
  }
  if (!Array.isArray(mints) || !mints.every((mint) => typeof mint === 'string' && MINT_PATTERN.test(mint))) {
    return 'Invalid mints'
  }
  const unique = [...new Set<string>(mints)]
  if (unique.length < 1 || unique.length > MAX_MINTS_PER_TOKEN) {
    return `Watch 1 to ${MAX_MINTS_PER_TOKEN} coins`
  }
  return { token, mints: unique }
}

export function parseUnwatch({ token }: Record<string, unknown>): { token: string } | string {
  if (typeof token !== 'string' || !TOKEN_PATTERN.test(token)) {
    return 'Invalid token'
  }
  return { token }
}

function count(sql: SqlStorage, query: string, ...params: (string | number)[]) {
  return sql.exec<{ n: number }>(query, ...params).one().n
}

function getMeta(sql: SqlStorage, key: string) {
  return sql.exec<{ value: string }>('SELECT value FROM watch_meta WHERE key = ?', key).toArray()[0]?.value ?? null
}

function setMeta(sql: SqlStorage, key: string, value: string | number) {
  sql.exec('INSERT OR REPLACE INTO watch_meta (key, value) VALUES (?, ?)', key, String(value))
}

// Watches every coin that fits under the shared cap. Returns a message when some did not fit.
export function setWatch(sql: SqlStorage, token: string, mints: string[]): string | null {
  sql.exec('DELETE FROM watches WHERE token = ?', token)
  const now = Date.now()
  let skipped = 0
  for (const mint of mints) {
    const isWatched = count(sql, 'SELECT COUNT(*) AS n FROM watches WHERE mint = ?', mint) > 0
    if (isWatched || count(sql, 'SELECT COUNT(DISTINCT mint) AS n FROM watches') < MAX_WATCHED_MINTS) {
      sql.exec('INSERT OR REPLACE INTO watches (token, mint, updated_at) VALUES (?, ?, ?)', token, mint, now)
    } else {
      skipped++
    }
  }
  return skipped > 0 ? 'Alerts for your coins are full right now. Try again later.' : null
}

export function clearWatch(sql: SqlStorage, token: string) {
  sql.exec('DELETE FROM watches WHERE token = ?', token)
  sql.exec('DELETE FROM watch_sent WHERE token = ?', token)
}

export function hasWatches(sql: SqlStorage) {
  return count(sql, 'SELECT COUNT(*) AS n FROM watches') > 0
}

function shortMint(mint: string) {
  return `${mint.slice(0, 4)}…${mint.slice(-4)}`
}

function formatUsd(value: number) {
  const digits = value >= 1000 ? 0 : 2
  return `$${value.toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits })}`
}

function symbolOf(sql: SqlStorage, mint: string) {
  return getMeta(sql, `symbol:${mint}`) || shortMint(mint)
}

function prune(sql: SqlStorage, now: number) {
  sql.exec('DELETE FROM watches WHERE updated_at < ?', now - WATCH_MAX_AGE_MS)
  sql.exec('DELETE FROM watch_sent WHERE at < ?', now - RESEND_MS)
  sql.exec('DELETE FROM watch_prices WHERE at < ? OR mint NOT IN (SELECT mint FROM watches)', now - PRICE_WINDOW_MS)
  sql.exec(
    `DELETE FROM watch_meta WHERE (key LIKE 'seen:%' OR key LIKE 'symbol:%')
     AND substr(key, instr(key, ':') + 1) NOT IN (SELECT mint FROM watches)`,
  )
}

// CoinGecko prices in calls of 30 coins. A failed call only loses its own coins.
export async function fetchPricesInChunks(mints: string[], apiKey: string) {
  const chunks = Array.from({ length: Math.ceil(mints.length / PRICE_CHUNK) }, (_, index) =>
    mints.slice(index * PRICE_CHUNK, (index + 1) * PRICE_CHUNK),
  )
  const results = await Promise.allSettled(chunks.map((chunk) => fetchPrices(chunk, apiKey)))
  const prices = new Map<string, number>()
  for (const result of results) {
    if (result.status === 'fulfilled') {
      for (const [mint, price] of result.value) {
        prices.set(mint, price)
      }
    }
  }
  return prices
}

function findDump(sql: SqlStorage, mint: string, now: number) {
  const { high, first } = sql
    .exec<{ high: number | null; first: number | null }>(
      'SELECT MAX(price) AS high, MIN(at) AS first FROM watch_prices WHERE mint = ? AND at >= ?',
      mint,
      now - PRICE_WINDOW_MS,
    )
    .one()
  if (high === null || first === null || now - first < MIN_PRICE_SPAN_MS) {
    return null
  }
  const latest = sql
    .exec<{ price: number }>(
      'SELECT price FROM watch_prices WHERE mint = ? AND at >= ? ORDER BY at DESC LIMIT ?',
      mint,
      now - PRICE_WINDOW_MS,
      RUG_CONFIRM_SAMPLES,
    )
    .toArray()
  const isConfirmed = latest.length === RUG_CONFIRM_SAMPLES && latest.every(({ price }) => price <= high * RUG_RATIO)
  return isConfirmed ? high : null
}

async function checkRugs(sql: SqlStorage, env: Env, mints: string[], now: number, prices: Map<string, number>) {
  const hits: Hit[] = []
  for (const [mint, price] of await fetchPricesInChunks(mints, env.COINGECKO_API_KEY)) {
    prices.set(mint, price)
    sql.exec('INSERT INTO watch_prices (mint, at, price) VALUES (?, ?, ?)', mint, now, price)
    const high = findDump(sql, mint, now)
    if (high !== null) {
      const pct = Math.round((1 - price / high) * 100)
      hits.push({
        kind: 'rug',
        mint,
        price,
        title: `${symbolOf(sql, mint)} is dumping: down ${pct}%`,
        message: `Down ${pct}% from ${formatPrice(high)} in 5 minutes. Tap Sell all to sell it in your wallet. Price via GeckoTerminal.`,
      })
    }
  }
  return hits
}

async function checkWhales(sql: SqlStorage, env: Env, mints: string[], now: number, prices: Map<string, number>) {
  const lastRun = Number(getMeta(sql, 'whale_at') ?? 0)
  if (now - lastRun < WHALE_INTERVAL_MS) {
    return []
  }
  setMeta(sql, 'whale_at', now)
  const cursor = Number(getMeta(sql, 'whale_cursor') ?? 0) % mints.length || 0
  const batch = [...mints.slice(cursor), ...mints.slice(0, cursor)].slice(0, WHALE_MINTS_PER_RUN)
  setMeta(sql, 'whale_cursor', (cursor + batch.length) % mints.length)

  const tokens = await fetchTokens(batch, env.COINGECKO_API_KEY)
  for (const [mint, { symbol }] of tokens) {
    if (symbol) {
      setMeta(sql, `symbol:${mint}`, symbol)
    }
  }
  const results = await Promise.allSettled(
    batch.map(async (mint): Promise<Hit | null> => {
      const token = tokens.get(mint)
      if (!token) {
        return null
      }
      const since = Number(getMeta(sql, `seen:${mint}`) ?? now - WHALE_INTERVAL_MS)
      const usd = await findWhaleBuy(mint, token.liquidityUsd, since, env.COINGECKO_API_KEY)
      setMeta(sql, `seen:${mint}`, now)
      if (usd === null) {
        return null
      }
      const price = prices.get(mint) ?? token.priceUsd
      return {
        kind: 'whale',
        mint,
        price,
        title: `A big wallet bought ${formatUsd(usd)} of ${symbolOf(sql, mint)}`,
        message: 'In the last minutes. Tap to see the coin. Data via GeckoTerminal.',
      }
    }),
  )
  return results.flatMap((result) => (result.status === 'fulfilled' && result.value ? [result.value] : []))
}

function recipients(sql: SqlStorage, hits: Hit[], now: number) {
  const pushes: Push[] = []
  for (const hit of hits) {
    const tokens = sql
      .exec<{ token: string }>(
        `SELECT token FROM watches WHERE mint = ?1 AND token NOT IN
         (SELECT token FROM watch_sent WHERE mint = ?1 AND kind = ?2 AND at >= ?3)`,
        hit.mint,
        hit.kind,
        now - RESEND_MS,
      )
      .toArray()
    pushes.push(...tokens.map(({ token }) => ({ ...hit, token })))
  }
  return pushes.slice(0, MAX_PUSHES_PER_RUN)
}

async function send(
  sql: SqlStorage,
  auth: GoogleAuth,
  { kind, mint, price, title, message, token }: Push,
  now: number,
) {
  const isRug = kind === 'rug'
  const result = await sendFcm(auth, {
    token,
    title,
    message,
    channelId: isRug ? 'rug-alarm' : 'price-alerts',
    categoryId: isRug ? 'rug_alarm' : 'price_alert_buy',
    tag: `${kind}-${mint}`,
    body: JSON.stringify({ kind, mint, price, side: isRug ? 'sell' : 'buy' }),
    ttlSeconds: isRug ? 300 : 900,
  })
  if (result === 'unregistered') {
    clearWatch(sql, token)
  } else if (result !== 'failed') {
    sql.exec('INSERT OR REPLACE INTO watch_sent (token, mint, kind, at) VALUES (?, ?, ?, ?)', token, mint, kind, now)
  }
}

export async function checkWatches(sql: SqlStorage, env: Env, now: number) {
  prune(sql, now)
  const mints = sql
    .exec<{ mint: string }>('SELECT DISTINCT mint FROM watches ORDER BY mint')
    .toArray()
    .map(({ mint }) => mint)
  if (mints.length === 0) {
    return
  }

  const prices = new Map<string, number>()
  const hits: Hit[] = []
  try {
    hits.push(...(await checkRugs(sql, env, mints, now, prices)))
  } catch {
    console.error('Rug check failed')
  }
  try {
    hits.push(...(await checkWhales(sql, env, mints, now, prices)))
  } catch {
    console.error('Whale check failed')
  }

  try {
    const pushes = recipients(sql, hits, now)
    if (pushes.length === 0) {
      return
    }
    const auth = await getGoogleAuth(env.FCM_SERVICE_ACCOUNT)
    if (!auth) {
      return
    }
    const sendNext = async () => {
      for (let push = pushes.pop(); push; push = pushes.pop()) {
        await send(sql, auth, push, now)
      }
    }
    await Promise.all(Array.from({ length: PUSH_CONCURRENCY }, sendNext))
  } catch {
    console.error('Watch pushes failed')
  }
}
