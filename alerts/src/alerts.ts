import { DurableObject } from 'cloudflare:workers'

import { getGoogleAuth, type GoogleAuth } from './google-auth'
import { sendPush } from './push'
import type { Alert, AlertKey, Env } from './types'
import { checkWatches, clearWatch, createWatchTables, fetchPricesInChunks, hasWatches, setWatch } from './watch'

const CHECK_INTERVAL_MS = 30_000
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000
const MAX_ALERTS_PER_TOKEN = 10
const MAX_MINTS = 100
const MAX_PUSHES_PER_RUN = 40
const PUSH_CONCURRENCY = 5

type HitRow = {
  token: string
  alert_id: string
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
    this.sql.exec(`CREATE TABLE IF NOT EXISTS price_alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      alert_id TEXT NOT NULL,
      token TEXT NOT NULL,
      mint TEXT NOT NULL,
      symbol TEXT NOT NULL,
      target REAL NOT NULL,
      is_above INTEGER NOT NULL,
      side TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      hit_price REAL,
      UNIQUE (token, alert_id)
    )`)
    const oldTable = this.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'alerts'").toArray()
    if (oldTable.length > 0) {
      ctx.storage.transactionSync(() => {
        this.sql.exec(
          `INSERT OR IGNORE INTO price_alerts
           (alert_id, token, mint, symbol, target, is_above, side, created_at, hit_price)
           SELECT mint, token, mint, symbol, target, is_above, side, created_at, hit_price FROM alerts`,
        )
        this.sql.exec('DROP TABLE alerts')
      })
    }
    createWatchTables(this.sql)
  }

  async add({ token, id, mint, symbol, target, isAbove, side }: Alert): Promise<string | null> {
    const tokenAlerts = this.count(
      'SELECT COUNT(*) AS n FROM price_alerts WHERE token = ? AND alert_id <> ?',
      token,
      id,
    )
    if (tokenAlerts >= MAX_ALERTS_PER_TOKEN) {
      return 'You can have 10 alerts at a time. Remove one first.'
    }
    const otherMints = this.count('SELECT COUNT(DISTINCT mint) AS n FROM price_alerts WHERE mint <> ?', mint)
    if (otherMints >= MAX_MINTS) {
      return 'Price alerts are full right now. Try again later.'
    }
    this.sql.exec(
      `INSERT OR REPLACE INTO price_alerts (alert_id, token, mint, symbol, target, is_above, side, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      token,
      mint,
      symbol,
      target,
      isAbove ? 1 : 0,
      side,
      Date.now(),
    )
    await this.ensureAlarm()
    return null
  }

  async remove({ token, id }: AlertKey) {
    this.sql.exec('DELETE FROM price_alerts WHERE token = ? AND alert_id = ?', token, id)
  }

  async watch({ token, mints }: { token: string; mints: string[] }): Promise<string | null> {
    const limitMessage = setWatch(this.sql, token, mints)
    await this.ensureAlarm()
    return limitMessage
  }

  async unwatch({ token }: { token: string }) {
    clearWatch(this.sql, token)
  }

  async alarm() {
    await this.ctx.storage.setAlarm(Date.now() + CHECK_INTERVAL_MS)
    try {
      this.sql.exec('DELETE FROM price_alerts WHERE created_at < ?', Date.now() - MAX_AGE_MS)
      await this.checkPrices()
    } catch {
      console.error('Price check failed')
    }
    try {
      await this.sendPushes()
    } catch {
      console.error('Sending pushes failed')
    }
    try {
      await checkWatches(this.sql, this.env, Date.now())
    } catch {
      console.error('Watch check failed')
    }
    if (this.count('SELECT COUNT(*) AS n FROM price_alerts') === 0 && !hasWatches(this.sql)) {
      await this.ctx.storage.deleteAlarm()
    }
  }

  private async ensureAlarm() {
    if ((await this.ctx.storage.getAlarm()) === null) {
      await this.ctx.storage.setAlarm(Date.now() + CHECK_INTERVAL_MS)
    }
  }

  private count(query: string, ...params: string[]) {
    return this.sql.exec<{ n: number }>(query, ...params).one().n
  }

  private lastId() {
    return this.count('SELECT COALESCE(MAX(id), 0) AS n FROM price_alerts')
  }

  private async checkPrices() {
    const rows = this.sql
      .exec<{ mint: string }>('SELECT DISTINCT mint FROM price_alerts WHERE hit_price IS NULL')
      .toArray()
    if (rows.length === 0) {
      return
    }
    const lastId = this.lastId()
    const mints = rows.map(({ mint }) => mint)
    const prices = await fetchPricesInChunks(mints, this.env.COINGECKO_API_KEY)
    for (const [mint, price] of prices) {
      this.sql.exec(
        `UPDATE price_alerts SET hit_price = ?1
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
        'SELECT id FROM price_alerts WHERE hit_price IS NOT NULL ORDER BY RANDOM() LIMIT ?',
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
    const [row] = this.sql.exec<HitRow>('SELECT * FROM price_alerts WHERE id = ?', id)
    if (!row) {
      return
    }
    const lastId = this.lastId()
    const result = await sendPush(auth, { ...row, id: row.alert_id }, row.hit_price)
    if (result === 'unregistered') {
      this.sql.exec('DELETE FROM price_alerts WHERE token = ? AND id <= ?', row.token, lastId)
      clearWatch(this.sql, row.token)
    } else if (result !== 'failed') {
      this.sql.exec('DELETE FROM price_alerts WHERE id = ?', id)
    }
  }
}
