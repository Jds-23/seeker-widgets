import type { WidgetInfo, WidgetTaskHandlerProps } from 'react-native-android-widget'

import { fetchSolanaNews, type SolanaNews } from '@/features/news/data-access/coingecko-news'
import {
  getCachedNews,
  getStoryIndex,
  removeStoryIndex,
  setCachedNews,
  showNextStory,
} from '@/features/news/data-access/news-store'
import { createSnapshotTaskHandler, defineSnapshotWidget, type Snapshot } from '@/lib/snapshot-widget'

import { FRONT_PAGE_WIDGET_NAME, FrontPageWidget } from './front-page-widget'

function renderFrontPage({
  error,
  info,
  isRefreshing,
  now,
  snapshot,
}: {
  error?: string | null
  info: WidgetInfo
  isRefreshing?: boolean
  now: number
  snapshot: Snapshot<SolanaNews> | null
}) {
  return (
    <FrontPageWidget
      error={error}
      height={info.height}
      isRefreshing={isRefreshing}
      news={snapshot}
      now={now}
      storyIndex={snapshot ? getStoryIndex(info.widgetId, snapshot) : 0}
      width={info.width}
    />
  )
}

export const frontPageWidget = defineSnapshotWidget({
  name: FRONT_PAGE_WIDGET_NAME,
  read: getCachedNews,
  refresh: async () => setCachedNews(await fetchSolanaNews()),
  render: renderFrontPage,
})

const snapshotTaskHandler = createSnapshotTaskHandler(frontPageWidget)

export async function frontPageTaskHandler(props: WidgetTaskHandlerProps) {
  const { clickAction, renderWidget, widgetAction, widgetInfo: info } = props

  // Next only flips through saved stories, so it's instant and spends no API credits.
  if (widgetAction === 'WIDGET_CLICK' && clickAction === 'NEXT_STORY') {
    const snapshot = getCachedNews()
    if (snapshot) {
      showNextStory(info.widgetId, snapshot)
      renderWidget(renderFrontPage({ info, now: Date.now(), snapshot }))
    }
    return
  }
  if (widgetAction === 'WIDGET_DELETED') {
    removeStoryIndex(info.widgetId)
  }
  await snapshotTaskHandler(props)
}
