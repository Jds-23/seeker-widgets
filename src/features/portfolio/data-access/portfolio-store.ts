import { useMemo, useState } from 'react'
import { createMMKV, useMMKVListener, useMMKVString } from 'react-native-mmkv'

import type { WalletTarget } from '@/features/wallet/data-access/resolve-wallet-input'

import type { BackfillQuery, PortfolioSnapshot, ValuePoint } from './coingecko-portfolio'

// Separate storage so the widget's headless task can read it without loading the app's providers.
const storage = createMMKV({ id: 'portfolio-widget' })

const ADDRESS_KEY = 'address'
const SNAPSHOT_KEY = 'snapshot'
const HISTORY_KEY = 'history'
const BACKFILL_KEY = 'backfill'
const LAST_CONNECTED_KEY = 'last-connected-address'

const HISTORY_MIN_GAP_MS = 10 * 60 * 1000
const HISTORY_MAX_POINTS = 2000
export const BACKFILL_MAX_AGE_MS = 6 * 60 * 60 * 1000

export type ChartRange = '1D' | '7D' | '30D'

const HOUR_MS = 60 * 60 * 1000

export const CHART_RANGES: Record<ChartRange, { ms: number } & BackfillQuery> = {
  '1D': { aggregate: 1, limit: 25, ms: 24 * HOUR_MS, resolution: 'hour' },
  '7D': { aggregate: 4, limit: 7 * 6 + 1, ms: 7 * 24 * HOUR_MS, resolution: 'hour' },
  '30D': { aggregate: 1, limit: 31, ms: 30 * 24 * HOUR_MS, resolution: 'day' },
}

export interface ChartPoint extends ValuePoint {
  estimated: boolean
}

interface StoredBackfill {
  address: string
  fetchedAt: number
  points: ValuePoint[]
}

function readJson<T>(key: string): T | null {
  return parseJson<T>(storage.getString(key))
}

function parseJson<T>(raw: string | undefined): T | null {
  if (!raw) {
    return null
  }
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function getWatchedAddress() {
  return storage.getString(ADDRESS_KEY) ?? null
}

export function setWatchedAddress(address: string) {
  if (address !== getWatchedAddress()) {
    storage.remove(SNAPSHOT_KEY)
    storage.remove(HISTORY_KEY)
    for (const range of Object.keys(CHART_RANGES)) {
      storage.remove(`${BACKFILL_KEY}:${range}`)
    }
  }
  storage.set(ADDRESS_KEY, address)
}

export function getCachedSnapshot(): PortfolioSnapshot | null {
  const snapshot = readJson<PortfolioSnapshot>(SNAPSHOT_KEY)
  return snapshot?.address === getWatchedAddress() ? snapshot : null
}

export function useWatchedAddress() {
  const [address] = useMMKVString(ADDRESS_KEY, storage)
  return address ?? null
}

export function useCachedSnapshot(): PortfolioSnapshot | null {
  const address = useWatchedAddress()
  const [raw] = useMMKVString(SNAPSHOT_KEY, storage)
  const snapshot = useMemo(() => parseJson<PortfolioSnapshot>(raw), [raw])
  return snapshot?.address === address ? snapshot : null
}

export function setCachedSnapshot(snapshot: PortfolioSnapshot) {
  storage.set(SNAPSHOT_KEY, JSON.stringify(snapshot))
  appendHistoryPoint(snapshot)
}

/** Value points recorded on each refresh (app or widget), oldest first. */
export function getHistory(): ValuePoint[] {
  return readJson<ValuePoint[]>(HISTORY_KEY) ?? []
}

function appendHistoryPoint(snapshot: PortfolioSnapshot) {
  if (snapshot.address !== getWatchedAddress()) {
    return
  }
  const history = getHistory()
  const point = { t: snapshot.updatedAt, v: snapshot.totalUsd }
  const last = history.at(-1)
  if (last && point.t - last.t < HISTORY_MIN_GAP_MS) {
    // Refreshed again soon after: replace the last point instead of crowding the chart.
    history[history.length - 1] = point
  } else {
    history.push(point)
  }
  storage.set(HISTORY_KEY, JSON.stringify(history.slice(-HISTORY_MAX_POINTS)))
}

export function getStoredBackfill(range: ChartRange): StoredBackfill | null {
  const stored = readJson<StoredBackfill>(`${BACKFILL_KEY}:${range}`)
  return stored?.address === getWatchedAddress() ? stored : null
}

export function setStoredBackfill(range: ChartRange, address: string, points: ValuePoint[]) {
  storage.set(`${BACKFILL_KEY}:${range}`, JSON.stringify({ address, fetchedAt: Date.now(), points }))
}

/**
 * Chart series for a range: estimated backfill for the older part, then real recorded values.
 * Ends at the latest snapshot so the chart's last point always matches the headline value.
 */
export function buildChartSeries(
  range: ChartRange,
  backfill: ValuePoint[],
  snapshot: PortfolioSnapshot | null,
): ChartPoint[] {
  const now = snapshot?.updatedAt ?? Date.now()
  const start = now - CHART_RANGES[range].ms
  const recorded = getHistory().filter((point) => point.t >= start)
  const firstRecorded = recorded[0]?.t ?? Number.POSITIVE_INFINITY

  const points: ChartPoint[] = [
    ...backfill
      .filter((point) => point.t >= start && point.t < firstRecorded)
      .map((point) => ({ ...point, estimated: true })),
    ...recorded.map((point) => ({ ...point, estimated: false })),
  ]

  if (snapshot && (points.length === 0 || points[points.length - 1].t < snapshot.updatedAt)) {
    points.push({ estimated: false, t: snapshot.updatedAt, v: snapshot.totalUsd })
  }
  return points
}

export function getLastConnectedAddress() {
  return storage.getString(LAST_CONNECTED_KEY) ?? null
}

export function setLastConnectedAddress(address: string) {
  storage.set(LAST_CONNECTED_KEY, address)
}

const PENDING_FOLLOW_KEY = 'pending-follow'
const PENDING_FOLLOW_MAX_AGE_MS = 10 * 60 * 1000
const WIDGET_SNAPSHOT_KEY = /^widget:(\d+):snapshot$/
const WIDGET_WALLET_KEY = /^widget:(\d+):wallet$/

const widgetWalletKey = (widgetId: number) => `widget:${widgetId}:wallet`
const widgetSnapshotKey = (widgetId: number) => `widget:${widgetId}:snapshot`

export function getWidgetWallet(widgetId: number): WalletTarget | null {
  return readJson<WalletTarget>(widgetWalletKey(widgetId))
}

export function setWidgetWallet(widgetId: number, wallet: WalletTarget) {
  if (wallet.address !== getWidgetWallet(widgetId)?.address) {
    storage.remove(widgetSnapshotKey(widgetId))
  }
  storage.set(widgetWalletKey(widgetId), JSON.stringify(wallet))
}

export function clearWidgetWallet(widgetId: number) {
  storage.remove(widgetWalletKey(widgetId))
  storage.remove(widgetSnapshotKey(widgetId))
}

export function getWidgetSnapshot(widgetId: number): PortfolioSnapshot | null {
  const snapshot = readJson<PortfolioSnapshot>(widgetSnapshotKey(widgetId))
  return snapshot && snapshot.address === getWidgetWallet(widgetId)?.address ? snapshot : null
}

export function setWidgetSnapshot(widgetId: number, snapshot: PortfolioSnapshot) {
  storage.set(widgetSnapshotKey(widgetId), JSON.stringify(snapshot))
}

export function getFollowedSnapshots(): PortfolioSnapshot[] {
  return storage
    .getAllKeys()
    .map((key) => WIDGET_SNAPSHOT_KEY.exec(key)?.[1])
    .map((id) => (id ? getWidgetSnapshot(Number(id)) : null))
    .filter((snapshot) => snapshot !== null)
}

export interface FollowedWallet {
  snapshot: PortfolioSnapshot | null
  wallet: WalletTarget
  widgetId: number
}

export function getFollowedWallets(): FollowedWallet[] {
  return storage
    .getAllKeys()
    .map((key) => WIDGET_WALLET_KEY.exec(key)?.[1])
    .filter((id) => id !== undefined)
    .map(Number)
    .sort((a, b) => a - b)
    .flatMap((widgetId) => {
      const wallet = getWidgetWallet(widgetId)
      return wallet ? [{ snapshot: getWidgetSnapshot(widgetId), wallet, widgetId }] : []
    })
}

export function useFollowedWallets(): FollowedWallet[] {
  const [followed, setFollowed] = useState(getFollowedWallets)
  useMMKVListener((key) => {
    if (key.startsWith('widget:')) {
      setFollowed(getFollowedWallets())
    }
  }, storage)
  return followed
}

export function setPendingFollow(wallet: WalletTarget) {
  storage.set(PENDING_FOLLOW_KEY, JSON.stringify({ savedAt: Date.now(), wallet }))
}

export function takePendingFollow(): WalletTarget | null {
  const pending = readJson<{ savedAt: number; wallet: WalletTarget }>(PENDING_FOLLOW_KEY)
  storage.remove(PENDING_FOLLOW_KEY)
  return pending && Date.now() - pending.savedAt < PENDING_FOLLOW_MAX_AGE_MS ? pending.wallet : null
}
