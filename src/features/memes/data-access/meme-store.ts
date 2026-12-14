import { createMMKV } from 'react-native-mmkv'

import { getLogos } from '@/lib/logos'
import type { Snapshot } from '@/lib/snapshot-widget'

import type { BoardRow, TokenSafety, TrendingRow, WinnerRow } from './coingecko-memes'

// Separate storage so the widget's headless task can read it without loading the app's providers.
const storage = createMMKV({ id: 'meme-widget' })

const BOARD_KEY = 'launch-board'
const TRENDING_KEY = 'trending'
const WINNERS_KEY = 'winners'
const SAFETY_KEY = 'safety'
const SAFETY_MAX_AGE_MS = 6 * 60 * 60 * 1000

export type TrendingTile = TrendingRow & { logo: string | null }
export type Winner = WinnerRow & { logo: string | null }

function readJson<T>(key: string): T | null {
  const raw = storage.getString(key)
  if (!raw) {
    return null
  }
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function readRows<Row>(
  key: string,
  getId: (row: Row) => string,
): Snapshot<(Row & { logo: string | null })[]> | null {
  const cached = readJson<Snapshot<Row[]>>(key)
  if (!cached) {
    return null
  }
  const logos = getLogos()
  return { ...cached, data: cached.data.map((row) => ({ ...row, logo: logos[getId(row)] ?? null })) }
}

export function writeRows<Row>(key: string, data: Row[]) {
  storage.set(key, JSON.stringify({ data, updatedAt: Date.now() }))
}

export function getCachedBoard(): Snapshot<BoardRow[]> | null {
  return readRows<Omit<BoardRow, 'logo'>>(BOARD_KEY, (row) => row.mint)
}

export function setCachedBoard(rows: Omit<BoardRow, 'logo'>[]) {
  writeRows(BOARD_KEY, rows)
}

export function getCachedTrending(): Snapshot<TrendingTile[]> | null {
  return readRows<TrendingRow>(TRENDING_KEY, (row) => row.mint)
}

export function setCachedTrending(rows: TrendingRow[]) {
  writeRows(TRENDING_KEY, rows)
}

export function getCachedWinners(): Snapshot<Winner[]> | null {
  return readRows<WinnerRow>(WINNERS_KEY, (row) => row.id)
}

export function setCachedWinners(rows: WinnerRow[]) {
  writeRows(WINNERS_KEY, rows)
}

type SafetyCache = Record<string, TokenSafety & { checkedAt: number }>

export function getCachedSafety(mint: string): TokenSafety | null {
  const entry = readJson<SafetyCache>(SAFETY_KEY)?.[mint]
  return entry && Date.now() - entry.checkedAt < SAFETY_MAX_AGE_MS ? entry : null
}

export function setCachedSafety(mint: string, safety: TokenSafety) {
  const now = Date.now()
  const current = Object.entries(readJson<SafetyCache>(SAFETY_KEY) ?? {}).filter(
    ([, entry]) => now - entry.checkedAt < SAFETY_MAX_AGE_MS,
  )
  storage.set(SAFETY_KEY, JSON.stringify({ ...Object.fromEntries(current), [mint]: { ...safety, checkedAt: now } }))
}
