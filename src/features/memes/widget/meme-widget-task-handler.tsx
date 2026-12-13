import type { WidgetTaskHandlerProps } from 'react-native-android-widget'
import { requestPinWidget, requestWidgetUpdate } from 'react-native-android-widget'

import { memePageFetchers, type MemePages } from '@/features/memes/data-access/coingecko-memes'
import {
  getCachedPage,
  getWidgetPage,
  removeWidgetPage,
  setCachedPage,
  setWidgetPage,
  STACK_PAGES,
  type StackPage,
} from '@/features/memes/data-access/meme-store'
import { fetchPortfolio } from '@/features/portfolio/data-access/coingecko-portfolio'
import {
  getCachedSnapshot,
  getWatchedAddress,
  setCachedSnapshot,
} from '@/features/portfolio/data-access/portfolio-store'
import { formatError } from '@/features/wallet/util/format-error'

import { MEME_WIDGET_NAME, MemeWidget, type MemeWidgetContent, type MemeWidgetProps } from './meme-widget'

// Switching pages reuses data younger than this instead of spending API credits.
const FRESH_MS = 5 * 60 * 1000

function themed(state: Omit<MemeWidgetProps, 'theme'>) {
  return {
    dark: <MemeWidget {...state} theme="dark" />,
    light: <MemeWidget {...state} theme="light" />,
  }
}

function readContent(page: StackPage): MemeWidgetContent {
  switch (page) {
    case 'trending':
      return { cached: getCachedPage(page), page }
    case 'new':
      return { cached: getCachedPage(page), page }
    case 'movers':
      return { cached: getCachedPage(page), page }
    case 'portfolio': {
      const snapshot = getCachedSnapshot()
      return {
        cached: snapshot && { data: snapshot, updatedAt: snapshot.updatedAt },
        hasAddress: getWatchedAddress() !== null,
        page,
      }
    }
  }
}

async function fetchMemePage<Page extends keyof MemePages>(page: Page) {
  setCachedPage(page, await memePageFetchers[page]())
}

async function fetchPage(page: StackPage) {
  if (page !== 'portfolio') {
    await fetchMemePage(page)
    return
  }
  const address = getWatchedAddress()
  if (address) {
    setCachedSnapshot(await fetchPortfolio(address))
  }
}

export async function memeWidgetTaskHandler({
  clickAction,
  clickActionData,
  renderWidget,
  widgetAction,
  widgetInfo: { widgetId },
}: WidgetTaskHandlerProps) {
  async function show({ force = false } = {}) {
    const page = getWidgetPage(widgetId)
    const content = readContent(page)
    const isFresh = content.cached !== null && Date.now() - content.cached.updatedAt < FRESH_MS
    const needsFetch = (force || !isFresh) && !(content.page === 'portfolio' && !content.hasAddress)

    renderWidget(themed({ content, isRefreshing: needsFetch }))
    if (!needsFetch) {
      return
    }

    let error: string | null = null
    try {
      await fetchPage(page)
    } catch (caught) {
      error = formatError(caught)
    }
    // Another tab may have been tapped while this was loading; that task draws its own page.
    if (getWidgetPage(widgetId) === page) {
      renderWidget(themed({ content: readContent(page), error }))
    }
  }

  switch (widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED':
      await show()
      break
    case 'WIDGET_CLICK':
      if (clickAction === 'REFRESH') {
        await show({ force: true })
      } else if (clickAction === 'SHOW_PAGE') {
        const page = STACK_PAGES.find((candidate) => candidate === clickActionData?.page)
        if (page) {
          setWidgetPage(widgetId, page)
          await show()
        }
      }
      break
    case 'WIDGET_DELETED':
      removeWidgetPage(widgetId)
      break
  }
}

/** Redraws every Meme Stack widget from cache, e.g. after the tracked wallet changes in the app. */
export async function renderCachedMemeWidgets() {
  await requestWidgetUpdate({
    renderWidget: ({ widgetId }) => themed({ content: readContent(getWidgetPage(widgetId)) }),
    widgetName: MEME_WIDGET_NAME,
  })
}

/** Opens the launcher's "Add widget" prompt. Resolves false when the launcher can't pin widgets. */
export async function pinMemeWidget() {
  try {
    return await requestPinWidget({ widgetName: MEME_WIDGET_NAME })
  } catch {
    return false
  }
}
