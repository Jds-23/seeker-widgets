import type { WidgetInfo, WidgetTaskHandlerProps } from 'react-native-android-widget'
import { requestPinWidget } from 'react-native-android-widget'

import { formatError } from '@/features/wallet/util/format-error'
import { WIDGET_REFRESH_TIMEOUT_MS, withDeadline } from '@/lib/with-timeout'

/** Saved data and when it was fetched (Unix ms). */
export interface Snapshot<Data> {
  data: Data
  updatedAt: number
}

interface SnapshotRender<Data> {
  error?: string | null
  info: WidgetInfo
  isRefreshing?: boolean
  now: number
  snapshot: Snapshot<Data> | null
}

// Redraws within this time (a resize, say) reuse saved data instead of spending API credits.
const FRESH_MS = 5 * 60 * 1000

/**
 * Task handler for a widget that shows one saved snapshot: draws it straight away, refreshes when it's old
 * or REFRESH is tapped, and keeps showing it when the refresh fails.
 */
export function createSnapshotTaskHandler<Data>({
  read,
  refresh,
  render,
}: {
  read: () => Snapshot<Data> | null
  refresh: () => Promise<void>
  render: (props: SnapshotRender<Data>) => React.JSX.Element
}) {
  return async ({ clickAction, renderWidget, widgetAction, widgetInfo: info }: WidgetTaskHandlerProps) => {
    if (widgetAction === 'WIDGET_DELETED' || (widgetAction === 'WIDGET_CLICK' && clickAction !== 'REFRESH')) {
      return
    }

    const snapshot = read()
    const isFresh = snapshot !== null && Date.now() - snapshot.updatedAt < FRESH_MS
    if (isFresh && widgetAction !== 'WIDGET_CLICK') {
      renderWidget(render({ info, now: Date.now(), snapshot }))
      return
    }

    renderWidget(render({ info, isRefreshing: true, now: Date.now(), snapshot }))
    let error: string | null = null
    try {
      await withDeadline(WIDGET_REFRESH_TIMEOUT_MS, refresh())
    } catch (caught) {
      error = formatError(caught)
    }
    renderWidget(render({ error, info, now: Date.now(), snapshot: read() }))
  }
}

/** Opens the launcher's "Add widget" prompt. Resolves false when the launcher can't pin widgets. */
export async function pinWidget(widgetName: string) {
  try {
    return await requestPinWidget({ widgetName })
  } catch {
    return false
  }
}
