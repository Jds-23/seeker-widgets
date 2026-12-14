import { createMMKV } from 'react-native-mmkv'

import type { Snapshot } from '@/lib/snapshot-widget'

import type { BoardRow, MemePages, TokenSafety } from './coingecko-memes'

// Separate storage so the widget's headless task can read it without loading the app's providers.
const storage = createMMKV({ id: 'meme-widget' })

const SAFETY_KEY = 'safety'
const SAFETY_MAX_AGE_MS = 6 * 60 * 60 * 1000

export const STACK_PAGES = ['trending', 'new', 'movers', 'portfolio'] as const
export type StackPage = (typeof STACK_PAGES)[number]

export type CachedPage<Data> = Snapshot<Data>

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

/** The page a widget is showing. Each widget on the home screen remembers its own. */
export function getWidgetPage(widgetId: number): StackPage {
  const stored = storage.getString(`page:${widgetId}`)
  return STACK_PAGES.find((page) => page === stored) ?? 'trending'
}

export function setWidgetPage(widgetId: number, page: StackPage) {
  storage.set(`page:${widgetId}`, page)
}

export function removeWidgetPage(widgetId: number) {
  storage.remove(`page:${widgetId}`)
}

/** Market data is shared by all widgets, so two widgets on one page don't fetch twice. */
export function getCachedPage<Page extends keyof MemePages>(page: Page) {
  return readJson<CachedPage<MemePages[Page]>>(`data:v2:${page}`)
}

export function setCachedPage<Page extends keyof MemePages>(page: Page, data: MemePages[Page]) {
  storage.set(`data:v2:${page}`, JSON.stringify({ data, updatedAt: Date.now() }))
}

const BOARD_KEY = 'launch-board'
const LOGOS_KEY = 'logos'

// Logos are stored once, apart from the rows, so they can be reused without downloading again.
export function getCachedLogo(mint: string): string | null {
  return readJson<Record<string, string | null>>(LOGOS_KEY)?.[mint] ?? null
}

/** Replaces all stored logos, so ones that left the board don't pile up. */
export function setCachedLogos(logos: Record<string, string | null>) {
  storage.set(LOGOS_KEY, JSON.stringify(logos))
}

export function getCachedBoard(): CachedPage<BoardRow[]> | null {
  const cached = readJson<CachedPage<Omit<BoardRow, 'logo'>[]>>(BOARD_KEY)
  const logos = readJson<Record<string, string | null>>(LOGOS_KEY) ?? {}
  return cached && { ...cached, data: cached.data.map((row) => ({ ...row, logo: logos[row.mint] ?? null })) }
}

export function setCachedBoard(rows: BoardRow[]) {
  const data = rows.map(({ logo: _logo, ...row }) => row)
  storage.set(BOARD_KEY, JSON.stringify({ data, updatedAt: Date.now() }))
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
