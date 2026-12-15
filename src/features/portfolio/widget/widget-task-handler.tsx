import type { WidgetInfo, WidgetTaskHandlerProps } from 'react-native-android-widget'
import {
  getWidgetInfo,
  requestPinWidget,
  requestWidgetUpdate,
  requestWidgetUpdateById,
} from 'react-native-android-widget'

import { syncWatchFromCache } from '@/features/alerts/data-access/watch-store'
import { FOLLOW_WIDGET_NAME, FollowWidget } from '@/features/follow/widget/follow-widget'
import {
  fetchPortfolio,
  fetchTokenLogos,
  type PortfolioSnapshot,
} from '@/features/portfolio/data-access/coingecko-portfolio'
import {
  clearWidgetWallet,
  getCachedSnapshot,
  getFollowedSnapshots,
  getWatchedAddress,
  getWidgetSnapshot,
  getWidgetWallet,
  setCachedSnapshot,
  setPendingFollow,
  setWidgetSnapshot,
  takePendingFollow,
} from '@/features/portfolio/data-access/portfolio-store'
import type { WalletTarget } from '@/features/wallet/data-access/resolve-wallet-input'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { formatError } from '@/features/wallet/util/format-error'
import { getLogos, refreshLogos } from '@/lib/logos'
import { FRESH_MS } from '@/lib/snapshot-widget'
import { WIDGET_REFRESH_TIMEOUT_MS, withDeadline } from '@/lib/with-timeout'

import { MAX_COINS, PORTFOLIO_WIDGET_NAME, PortfolioWidget, type PortfolioWidgetProps } from './portfolio-widget'

const LOGOS_TIMEOUT_MS = 5000

export type RenderState = Omit<PortfolioWidgetProps, 'height' | 'logos' | 'width'>
type RenderWidget = WidgetTaskHandlerProps['renderWidget']

export function renderPortfolio({ height, width }: Pick<WidgetInfo, 'height' | 'width'>, state: RenderState) {
  return <PortfolioWidget {...state} height={height} logos={getLogos()} width={width} />
}

export function renderFollow(
  { height, widgetId, width }: Pick<WidgetInfo, 'height' | 'widgetId' | 'width'>,
  { error, isRefreshing, snapshot }: RenderState,
) {
  return (
    <FollowWidget
      error={error}
      height={height}
      isRefreshing={isRefreshing}
      logos={getLogos()}
      snapshot={snapshot}
      wallet={getWidgetWallet(widgetId)}
      widgetId={widgetId}
      width={width}
    />
  )
}

function cachedState(error?: string | null): RenderState {
  return { address: getWatchedAddress(), error, snapshot: getCachedSnapshot() }
}

function followedState(widgetId: number, wallet: WalletTarget, error?: string | null): RenderState {
  return {
    address: wallet.address,
    error,
    followLabel: wallet.label ?? ellipsify(wallet.address, 4),
    snapshot: getWidgetSnapshot(widgetId),
  }
}

function widgetState(widgetId: number, ownState: RenderState = cachedState()): RenderState {
  const wallet = getWidgetWallet(widgetId)
  return wallet ? followedState(widgetId, wallet) : ownState
}

function portfolioMints() {
  const snapshots = [getCachedSnapshot(), ...getFollowedSnapshots()].filter(
    (snapshot): snapshot is PortfolioSnapshot => snapshot !== null,
  )
  return [
    ...new Set(
      snapshots.flatMap((snapshot) => snapshot.holdings.slice(0, MAX_COINS).map((holding) => holding.tokenAddress)),
    ),
  ]
}

export async function refreshPortfolioLogos(): Promise<boolean> {
  const mints = portfolioMints()
  if (mints.length === 0) {
    return false
  }
  try {
    const before = getLogos()
    const urls = mints.every((mint) => before[mint]) ? {} : await fetchTokenLogos(mints)
    await refreshLogos(
      'portfolio',
      portfolioMints().map((mint) => ({ id: mint, imageUrl: urls[mint] ?? null })),
    )
    const after = getLogos()
    return mints.some((mint) => after[mint] && !before[mint])
  } catch {
    return false
  }
}

// Shows the cached snapshot right away, then fetches fresh data and re-renders.
async function refreshPortfolio(render: (state: RenderState) => void) {
  const address = getWatchedAddress()
  if (!address) {
    render(cachedState())
    return
  }

  render({ ...cachedState(), isRefreshing: true })
  let error: string | null = null
  try {
    const snapshot = await withDeadline(WIDGET_REFRESH_TIMEOUT_MS, fetchPortfolio(address))
    if (getWatchedAddress() === address) {
      setCachedSnapshot(snapshot)
    }
  } catch (caught) {
    if (getWatchedAddress() === address) {
      error = formatError(caught)
    }
  }
  render(cachedState(error))
  // Keeps the server-side dump-alarm watch alive (it expires after 7 days). Runs beside the logo
  // fetch, after the render, and is awaited so a headless widget task doesn't end mid-request.
  const [, logosChanged] = await Promise.all([
    error ? undefined : syncWatchFromCache().catch(() => undefined),
    error ? false : withDeadline(LOGOS_TIMEOUT_MS, refreshPortfolioLogos()).catch(() => false),
  ])
  if (logosChanged) {
    render(cachedState())
  }
}

async function refreshFollowed(widgetId: number, wallet: WalletTarget, render: (state: RenderState) => void) {
  const isCurrent = () => getWidgetWallet(widgetId)?.address === wallet.address
  render({ ...followedState(widgetId, wallet), isRefreshing: true })
  let error: string | null = null
  try {
    const snapshot = await withDeadline(WIDGET_REFRESH_TIMEOUT_MS, fetchPortfolio(wallet.address))
    if (isCurrent()) {
      setWidgetSnapshot(widgetId, snapshot)
    }
  } catch (caught) {
    if (isCurrent()) {
      error = formatError(caught)
    }
  }
  render(followedState(widgetId, wallet, error))
  if (!error && (await withDeadline(LOGOS_TIMEOUT_MS, refreshPortfolioLogos()).catch(() => false))) {
    render(followedState(widgetId, wallet))
  }
}

export async function refreshFollowedWidget(widgetId: number, render: (state: RenderState) => void) {
  const wallet = getWidgetWallet(widgetId)
  await (wallet ? refreshFollowed(widgetId, wallet, render) : render({ address: null, snapshot: null }))
}

export async function refreshPortfolioWidget(widgetInfo: WidgetInfo, renderWidget: RenderWidget) {
  if (widgetInfo.widgetName === FOLLOW_WIDGET_NAME) {
    await refreshFollowedWidget(widgetInfo.widgetId, (state) => renderWidget(renderFollow(widgetInfo, state)))
    return
  }
  const wallet = getWidgetWallet(widgetInfo.widgetId)
  const render = (state: RenderState) => renderWidget(renderPortfolio(widgetInfo, state))
  await (wallet ? refreshFollowed(widgetInfo.widgetId, wallet, render) : refreshPortfolio(render))
}

export async function widgetTaskHandler({
  clickAction,
  renderWidget,
  widgetAction,
  widgetInfo,
}: WidgetTaskHandlerProps) {
  if (widgetInfo.widgetName !== PORTFOLIO_WIDGET_NAME) {
    return
  }

  switch (widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED':
      await refreshPortfolioWidget(widgetInfo, renderWidget)
      break
    case 'WIDGET_CLICK':
      if (clickAction === 'REFRESH') {
        await refreshPortfolioWidget(widgetInfo, renderWidget)
      }
      break
    case 'WIDGET_DELETED':
      clearWidgetWallet(widgetInfo.widgetId)
      break
    default:
      break
  }
}

/**
 * Opens the launcher's "Add widget" prompt. Resolves false when the launcher can't pin widgets,
 * so the caller can show manual instructions instead.
 */
export async function pinPortfolioWidget() {
  try {
    return await requestPinWidget({ widgetName: PORTFOLIO_WIDGET_NAME })
  } catch {
    return false
  }
}

export async function followWalletInWidget(wallet: WalletTarget) {
  setPendingFollow(wallet)
  const pinned = await requestPinWidget({ widgetName: FOLLOW_WIDGET_NAME }).catch(() => false)
  if (!pinned) {
    takePendingFollow()
  }
  return pinned
}

/** Pushes the cached snapshot (and an optional error) to widgets without fetching again. */
export async function renderCachedPortfolioWidgets(error?: string | null) {
  const render = () =>
    requestWidgetUpdate({
      renderWidget: (info) => renderPortfolio(info, widgetState(info.widgetId, cachedState(error))),
      widgetName: PORTFOLIO_WIDGET_NAME,
    })
  await render()
  if (!error && (await refreshPortfolioLogos())) {
    await render()
  }
}

export function isStale(snapshot: PortfolioSnapshot | null) {
  return !snapshot || Date.now() - snapshot.updatedAt >= FRESH_MS
}

export async function refreshPlacedPortfolioWidgets() {
  const widgets = await getWidgetInfo(PORTFOLIO_WIDGET_NAME)
  const followed = widgets.flatMap(({ widgetId }) => {
    const wallet = getWidgetWallet(widgetId)
    return wallet && isStale(getWidgetSnapshot(widgetId)) ? [{ wallet, widgetId }] : []
  })

  if (
    getWatchedAddress() &&
    isStale(getCachedSnapshot()) &&
    widgets.some(({ widgetId }) => !getWidgetWallet(widgetId))
  ) {
    await refreshPortfolio((state) => {
      void requestWidgetUpdate({
        renderWidget: (info) => renderPortfolio(info, widgetState(info.widgetId, state)),
        widgetName: PORTFOLIO_WIDGET_NAME,
      })
    })
  }

  for (const { wallet, widgetId } of followed) {
    try {
      await refreshFollowed(widgetId, wallet, (state) => {
        void requestWidgetUpdateById({
          renderWidget: (info) => renderPortfolio(info, state),
          widgetId,
          widgetName: PORTFOLIO_WIDGET_NAME,
        })
      })
    } catch {}
  }
}
