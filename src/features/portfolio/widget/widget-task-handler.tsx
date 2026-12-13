import type { WidgetTaskHandlerProps } from 'react-native-android-widget'
import { requestPinWidget, requestWidgetUpdate } from 'react-native-android-widget'

import { fetchPortfolio } from '@/features/portfolio/data-access/coingecko-portfolio'
import {
  getCachedSnapshot,
  getWatchedAddress,
  setCachedSnapshot,
} from '@/features/portfolio/data-access/portfolio-store'
import { formatError } from '@/features/wallet/util/format-error'

import { PORTFOLIO_WIDGET_NAME, PortfolioWidget, type PortfolioWidgetProps } from './portfolio-widget'

export type RenderState = Omit<PortfolioWidgetProps, 'theme'>
type Render = (state: RenderState) => void

export function themed(state: RenderState) {
  return {
    dark: <PortfolioWidget {...state} theme="dark" />,
    light: <PortfolioWidget {...state} theme="light" />,
  }
}

// Shows the cached snapshot right away, then fetches fresh data and re-renders.
async function refreshPortfolio(render: Render) {
  const address = getWatchedAddress()
  const cached = getCachedSnapshot()

  if (!address) {
    render({ address: null, snapshot: null })
    return
  }

  render({ address, isRefreshing: true, snapshot: cached })
  try {
    const snapshot = await fetchPortfolio(address)
    setCachedSnapshot(snapshot)
    render({ address, snapshot })
  } catch (error) {
    render({ address, error: formatError(error), snapshot: cached })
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
      await refreshPortfolio((state) => renderWidget(themed(state)))
      break
    case 'WIDGET_CLICK':
      if (clickAction === 'REFRESH') {
        await refreshPortfolio((state) => renderWidget(themed(state)))
      }
      break
    default:
      break
  }
}

// Called from the app after the watched address changes.
export async function updatePortfolioWidgets() {
  await refreshPortfolio((state) => {
    void requestWidgetUpdate({ renderWidget: () => themed(state), widgetName: PORTFOLIO_WIDGET_NAME })
  })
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
  const state: RenderState = { address: getWatchedAddress(), error, snapshot: getCachedSnapshot() }
  await requestWidgetUpdate({ renderWidget: () => themed(state), widgetName: PORTFOLIO_WIDGET_NAME })
}
