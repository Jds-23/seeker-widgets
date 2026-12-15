import { getWidgetInfo, requestWidgetUpdate } from 'react-native-android-widget'

import { getAlerts, getCachedPrices } from '@/features/alerts/data-access/alert-store'
import { refreshAlertPrices } from '@/features/alerts/data-access/coingecko-alerts'
import { getWatchedAddress } from '@/features/portfolio/data-access/portfolio-store'
import { getLogos } from '@/lib/logos'
import { createSnapshotTaskHandler, defineSnapshotWidget } from '@/lib/snapshot-widget'

import { PRICE_ALERT_WIDGET_NAME, PriceAlertWidget, type PriceAlertWidgetProps } from './price-alert-widget'

function renderPriceAlert(props: Omit<PriceAlertWidgetProps, 'alerts' | 'hasWallet' | 'logos'>) {
  return (
    <PriceAlertWidget {...props} alerts={getAlerts()} hasWallet={getWatchedAddress() !== null} logos={getLogos()} />
  )
}

export const priceAlertWidget = defineSnapshotWidget({
  name: PRICE_ALERT_WIDGET_NAME,
  read: getCachedPrices,
  refresh: refreshAlertPrices,
  render: ({ error, info, isRefreshing, snapshot }) =>
    renderPriceAlert({ error, height: info.height, isRefreshing, prices: snapshot, width: info.width }),
})

export const priceAlertTaskHandler = createSnapshotTaskHandler(priceAlertWidget)

export async function renderAlertWidgets() {
  await requestWidgetUpdate({
    renderWidget: ({ height, width }) => renderPriceAlert({ height, prices: getCachedPrices(), width }),
    widgetName: PRICE_ALERT_WIDGET_NAME,
  })
}

export async function refreshAlertWidgets() {
  await renderAlertWidgets()
  if ((await getWidgetInfo(PRICE_ALERT_WIDGET_NAME)).length > 0) {
    await refreshAlertPrices()
    await renderAlertWidgets()
  }
}
