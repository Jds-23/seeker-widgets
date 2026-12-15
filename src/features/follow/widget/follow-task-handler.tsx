import type { WidgetTaskHandlerProps } from 'react-native-android-widget'
import { getWidgetInfo, requestWidgetUpdateById } from 'react-native-android-widget'

import {
  clearWidgetWallet,
  getWidgetSnapshot,
  getWidgetWallet,
  setWidgetWallet,
  takePendingFollow,
} from '@/features/portfolio/data-access/portfolio-store'
import {
  isStale,
  refreshFollowedWidget,
  refreshPortfolioWidget,
  renderFollow,
} from '@/features/portfolio/widget/widget-task-handler'

import { FOLLOW_WIDGET_NAME } from './follow-widget'

export async function followTaskHandler({
  clickAction,
  renderWidget,
  widgetAction,
  widgetInfo,
}: WidgetTaskHandlerProps) {
  switch (widgetAction) {
    case 'WIDGET_ADDED': {
      const pending = takePendingFollow()
      if (pending) {
        setWidgetWallet(widgetInfo.widgetId, pending)
      }
      await refreshPortfolioWidget(widgetInfo, renderWidget)
      break
    }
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

export async function refreshFollowWidget(widgetId: number): Promise<void> {
  await refreshFollowedWidget(widgetId, (state) => {
    void requestWidgetUpdateById({
      renderWidget: (info) => renderFollow(info, state),
      widgetId,
      widgetName: FOLLOW_WIDGET_NAME,
    })
  })
}

export async function refreshPlacedFollowWidgets(): Promise<void> {
  const widgets = await getWidgetInfo(FOLLOW_WIDGET_NAME)
  for (const { widgetId } of widgets) {
    if (getWidgetWallet(widgetId) && isStale(getWidgetSnapshot(widgetId))) {
      try {
        await refreshFollowWidget(widgetId)
      } catch {}
    }
  }
}
