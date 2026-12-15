import { DurableObject } from 'cloudflare:workers'

import { getGoogleAuth, type GoogleAuth } from './google-auth'
import { fetchPrices } from './prices'
import { sendPush } from './push'
import type { Alert, AlertKey, Env } from './types'

const CHECK_INTERVAL_MS = 30_000
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000
const MAX_ALERTS_PER_TOKEN = 10
const MAX_MINTS = 100
const MAX_PUSHES_PER_RUN = 40
const PUSH_CONCURRENCY = 5

type HitRow = {
  token: string
  mint: string
  symbol: string
  target: number
  side: Alert['side']
  hit_price: number
}

export class Alerts extends DurableObject<Env> {
  private sql: SqlStorage

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    this.sql = ctx.storage.sql
    this.sql.exec(`CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token TEXT NOT NULL,
      mint TEXT NOT NULL,
      symbol TEXT NOT NULL,
      target REAL NOT NULL,
      is_above INTEGER NOT NULL,
      side TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      hit_price REAL,
      UNIQUE (token, mint)
    )`)
  }

  async add({ token, mint, symbol, target, isAbove, side }: Alert): Promise<string | null> {
    const tokenAlerts = this.count('SELECT COUNT(*) AS n FROM alerts WHERE token = ? AND mint <> ?', token, mint)
    if (tokenAlerts >= MAX_ALERTS_PER_TOKEN) {
      return 'You can have 10 alerts at a time. Remove one first.'
    }
    const otherMints = this.count('SELECT COUNT(DISTINCT mint) AS n FROM alerts WHERE mint <> ?', mint)
    if (otherMints >= MAX_MINTS) {
      return 'Price alerts are full right now. Try again later.'
    }
    this.sql.exec(
      `INSERT OR REPLACE INTO alerts (token, mint, symbol, target, is_above, side, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      token,
      mint,
      symbol,
      target,
      isAbove ? 1 : 0,
      side,
      Date.now(),
    )
    if ((await this.ctx.storage.getAlarm()) === null) {
      await this.ctx.storage.setAlarm(Date.now() + CHECK_INTERVAL_MS)
    }
    return null
  }

  async remove({ token, mint }: AlertKey) {
    this.sql.exec('DELETE FROM alerts WHERE token = ? AND mint = ?', token, mint)
  }

  async alarm() {
    await this.ctx.storage.setAlarm(Date.now() + CHECK_INTERVAL_MS)
    try {
      this.sql.exec('DELETE FROM alerts WHERE created_at < ?', Date.now() - MAX_AGE_MS)
      await this.checkPrices()
    } catch {
      console.error('Price check failed')
    }
    try {
      await this.sendPushes()
    } catch {
      console.error('Sending pushes failed')
    }
    if (this.count('SELECT COUNT(*) AS n FROM alerts') === 0) {
      await this.ctx.storage.deleteAlarm()
    }
  }

  private count(query: string, ...params: string[]) {
    return this.sql.exec<{ n: number }>(query, ...params).one().n
  }

  private lastId() {
    return this.count('SELECT COALESCE(MAX(id), 0) AS n FROM alerts')
  }

  private async checkPrices() {
    const rows = this.sql.exec<{ mint: string }>('SELECT DISTINCT mint FROM alerts WHERE hit_price IS NULL').toArray()
    if (rows.length === 0) {
      return
    }
    const lastId = this.lastId()
    const mints = rows.map(({ mint }) => mint)
    const prices = await fetchPrices(mints, this.env.COINGECKO_API_KEY)
    for (const [mint, price] of prices) {
      this.sql.exec(
        `UPDATE alerts SET hit_price = ?1
         WHERE mint = ?2 AND id <= ?3 AND hit_price IS NULL
         AND ((is_above = 1 AND ?1 >= target) OR (is_above = 0 AND ?1 <= target))`,
        price,
        mint,
        lastId,
      )
    }
  }

  private async sendPushes() {
    const ids = this.sql
      .exec<{ id: number }>(
        'SELECT id FROM alerts WHERE hit_price IS NOT NULL ORDER BY RANDOM() LIMIT ?',
        MAX_PUSHES_PER_RUN,
      )
      .toArray()
      .map(({ id }) => id)
    if (ids.length === 0) {
      return
    }
    const auth = await getGoogleAuth(this.env.FCM_SERVICE_ACCOUNT)
    if (!auth) {
      return
    }
    const sendNext = async () => {
      for (let id = ids.pop(); id !== undefined; id = ids.pop()) {
        await this.sendHit(id, auth)
      }
    }
    await Promise.all(Array.from({ length: PUSH_CONCURRENCY }, sendNext))
  }

  private async sendHit(id: number, auth: GoogleAuth) {
    const [row] = this.sql.exec<HitRow>('SELECT * FROM alerts WHERE id = ?', id)
    if (!row) {
      return
    }
    const lastId = this.lastId()
    const result = await sendPush(auth, row, row.hit_price)
    if (result === 'unregistered') {
      this.sql.exec('DELETE FROM alerts WHERE token = ? AND id <= ?', row.token, lastId)
    } else if (result !== 'failed') {
      this.sql.exec('DELETE FROM alerts WHERE id = ?', id)
    }
  }
}
