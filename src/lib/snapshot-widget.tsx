import { AppState } from 'react-native'
import type { WidgetInfo, WidgetTaskHandlerProps } from 'react-native-android-widget'
import { getWidgetInfo, requestPinWidget, requestWidgetUpdate } from 'react-native-android-widget'

import { formatError } from '@/features/wallet/util/format-error'
import { logError } from '@/lib/debug-log'
import { waitUntilActive } from '@/lib/wait-until-active'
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
export const FRESH_MS = 5 * 60 * 1000
const PROMPT_OPEN_TIMEOUT_MS = 5000
const WIDGET_BIND_TIMEOUT_MS = 7000
const POLL_MS = 200

export interface SnapshotWidget<Data> {
  name: string
  read: () => Snapshot<Data> | null
  refresh: () => Promise<void>
  render: (props: SnapshotRender<Data>) => React.JSX.Element
}

export function defineSnapshotWidget<Data>(widget: SnapshotWidget<Data>) {
  return widget
}

/**
 * Task handler for a widget that shows one saved snapshot: draws it straight away, refreshes when it's old
 * or REFRESH is tapped, and keeps showing it when the refresh fails.
 */
export function createSnapshotTaskHandler<Data>({ name, read, refresh, render }: SnapshotWidget<Data>) {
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
      logError(`widget ${name}`, caught)
    }
    renderWidget(render({ error, info, now: Date.now(), snapshot: read() }))
  }
}

/** Refreshes a widget's data when one is on the home screen and its snapshot is old, then redraws it. */
export async function refreshPlacedSnapshotWidget<Data>({ name, read, refresh, render }: SnapshotWidget<Data>) {
  const snapshot = read()
  if (snapshot !== null && Date.now() - snapshot.updatedAt < FRESH_MS) {
    return
  }
  if ((await getWidgetInfo(name)).length === 0) {
    return
  }

  await requestWidgetUpdate({
    renderWidget: (info) => render({ info, isRefreshing: true, now: Date.now(), snapshot }),
    widgetName: name,
  })
  let error: string | null = null
  try {
    await withDeadline(WIDGET_REFRESH_TIMEOUT_MS, refresh())
  } catch (caught) {
    error = formatError(caught)
    logError(`widget ${name}`, caught)
  }
  await requestWidgetUpdate({
    renderWidget: (info) => render({ error, info, now: Date.now(), snapshot: read() }),
    widgetName: name,
  })
}

/** Opens the launcher's "Add widget" prompt. Resolves false when the launcher can't pin widgets. */
export async function pinWidget(widgetName: string) {
  try {
    return await requestPinWidget({ widgetName })
  } catch {
    return false
  }
}

export async function addWidget(widgetName: string): Promise<'added' | 'cancelled' | 'unsupported'> {
  const before = (await getWidgetInfo(widgetName)).map(({ widgetId }) => widgetId)
  let hasLeft = false
  const subscription = AppState.addEventListener('change', (state) => {
    hasLeft ||= state !== 'active'
  })
  try {
    if (!(await pinWidget(widgetName))) {
      return 'unsupported'
    }
    await pollUntil(() => hasLeft, PROMPT_OPEN_TIMEOUT_MS)
  } finally {
    subscription.remove()
  }

  await waitUntilActive()
  const isAdded = await pollUntil(
    async () => (await getWidgetInfo(widgetName)).some(({ widgetId }) => !before.includes(widgetId)),
    WIDGET_BIND_TIMEOUT_MS,
  )
  return isAdded ? 'added' : 'cancelled'
}

async function pollUntil(check: () => boolean | Promise<boolean>, timeoutMs: number) {
  const deadline = Date.now() + timeoutMs
  while (!(await check())) {
    if (Date.now() >= deadline) {
      return false
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_MS))
  }
  return true
}
