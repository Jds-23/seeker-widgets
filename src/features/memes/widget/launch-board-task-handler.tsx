import type { WidgetTaskHandlerProps } from 'react-native-android-widget'
import { requestPinWidget } from 'react-native-android-widget'

import { fetchLaunchBoard } from '@/features/memes/data-access/coingecko-memes'
import { getCachedBoard, setCachedBoard } from '@/features/memes/data-access/meme-store'
import { formatError } from '@/features/wallet/util/format-error'

import { LAUNCH_BOARD_WIDGET_NAME, LaunchBoardWidget } from './launch-board-widget'

// Redraws within this time (a resize, say) reuse saved data instead of spending API credits.
const FRESH_MS = 5 * 60 * 1000

export async function launchBoardTaskHandler({
  clickAction,
  renderWidget,
  widgetAction,
  widgetInfo: { height, width },
}: WidgetTaskHandlerProps) {
  if (widgetAction === 'WIDGET_DELETED' || (widgetAction === 'WIDGET_CLICK' && clickAction !== 'REFRESH')) {
    return
  }

  const cached = getCachedBoard()
  const isFresh = cached !== null && Date.now() - cached.updatedAt < FRESH_MS
  if (isFresh && widgetAction !== 'WIDGET_CLICK') {
    renderWidget(<LaunchBoardWidget board={cached} height={height} now={Date.now()} width={width} />)
    return
  }

  renderWidget(<LaunchBoardWidget board={cached} height={height} isRefreshing now={Date.now()} width={width} />)
  let error: string | null = null
  try {
    setCachedBoard(await fetchLaunchBoard())
  } catch (caught) {
    error = formatError(caught)
  }
  renderWidget(
    <LaunchBoardWidget board={getCachedBoard()} error={error} height={height} now={Date.now()} width={width} />,
  )
}

/** Opens the launcher's "Add widget" prompt. Resolves false when the launcher can't pin widgets. */
export async function pinLaunchBoardWidget() {
  try {
    return await requestPinWidget({ widgetName: LAUNCH_BOARD_WIDGET_NAME })
  } catch {
    return false
  }
}
