import type { WidgetInfo, WidgetTaskHandlerProps } from 'react-native-android-widget'
import { getWidgetInfo, requestPinWidget, requestWidgetUpdate } from 'react-native-android-widget'

import { fetchPortfolio, fetchTokenLogos } from '@/features/portfolio/data-access/coingecko-portfolio'
import {
  getCachedSnapshot,
  getWatchedAddress,
  setCachedSnapshot,
} from '@/features/portfolio/data-access/portfolio-store'
import { formatError } from '@/features/wallet/util/format-error'
import { getLogos, refreshLogos } from '@/lib/logos'
import { FRESH_MS } from '@/lib/snapshot-widget'
import { WIDGET_REFRESH_TIMEOUT_MS, withDeadline } from '@/lib/with-timeout'

import { MAX_COINS, PORTFOLIO_WIDGET_NAME, PortfolioWidget, type PortfolioWidgetProps } from './portfolio-widget'

const LOGOS_TIMEOUT_MS = 5000

type RenderState = Omit<PortfolioWidgetProps, 'height' | 'logos' | 'width'>

export function renderPortfolio({ height, width }: Pick<WidgetInfo, 'height' | 'width'>, state: RenderState) {
  return <PortfolioWidget {...state} height={height} logos={getLogos()} width={width} />
}

function cachedState(error?: string | null): RenderState {
  return { address: getWatchedAddress(), error, snapshot: getCachedSnapshot() }
}

async function refreshPortfolioLogos(): Promise<boolean> {
  const snapshot = getCachedSnapshot()
  if (!snapshot) {
    return false
  }
  try {
    const mints = [...new Set(snapshot.holdings.slice(0, MAX_COINS).map((holding) => holding.tokenAddress))]
    const before = getLogos()
    const urls = mints.every((mint) => before[mint]) ? {} : await fetchTokenLogos(mints)
    if (getWatchedAddress() !== snapshot.address) {
      return false
    }
    await refreshLogos(
      'portfolio',
      mints.map((mint) => ({ id: mint, imageUrl: urls[mint] ?? null })),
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
  if (!error && (await withDeadline(LOGOS_TIMEOUT_MS, refreshPortfolioLogos()).catch(() => false))) {
    render(cachedState())
  }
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
      await refreshPortfolio((state) => renderWidget(renderPortfolio(widgetInfo, state)))
      break
    case 'WIDGET_CLICK':
      if (clickAction === 'REFRESH') {
        await refreshPortfolio((state) => renderWidget(renderPortfolio(widgetInfo, state)))
      }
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

/** Pushes the cached snapshot (and an optional error) to widgets without fetching again. */
export async function renderCachedPortfolioWidgets(error?: string | null) {
  const render = () =>
    requestWidgetUpdate({
      renderWidget: (info) => renderPortfolio(info, cachedState(error)),
      widgetName: PORTFOLIO_WIDGET_NAME,
    })
  await render()
  if (!error && (await refreshPortfolioLogos())) {
    await render()
  }
}

export async function refreshPlacedPortfolioWidgets() {
  const snapshot = getCachedSnapshot()
  if (!getWatchedAddress() || (snapshot && Date.now() - snapshot.updatedAt < FRESH_MS)) {
    return
  }
  if ((await getWidgetInfo(PORTFOLIO_WIDGET_NAME)).length === 0) {
    return
  }
  await refreshPortfolio((state) => {
    void requestWidgetUpdate({
      renderWidget: (info) => renderPortfolio(info, state),
      widgetName: PORTFOLIO_WIDGET_NAME,
    })
  })
}
