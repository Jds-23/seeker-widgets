import { refreshAlertWidgets, renderAlertWidgets } from '@/features/alerts/widget/price-alert-task-handler'

import { getAlerts, type PriceAlert, removeAlert, setAlert } from './alert-store'
import { ALERTS_URL, cleanSymbol, deleteAlert, postAlert } from './alerts-api'
import { getDeviceToken, getPushToken } from './push'

export async function saveAlert(
  alert: Omit<PriceAlert, 'createdAt' | 'hitPrice' | 'token'>,
): Promise<'denied' | 'saved'> {
  const push = await getPushToken()
  if (push.status === 'denied') {
    return 'denied'
  }
  const saved = {
    ...alert,
    createdAt: Date.now(),
    symbol: cleanSymbol(alert.symbol, alert.mint),
    token: push.token,
  }
  await postAlert(saved)
  setAlert(saved)
  void refreshAlertWidgets().catch(console.warn)
  return 'saved'
}

export async function cancelAlert({ hitPrice, mint, token }: PriceAlert) {
  if (hitPrice === undefined) {
    await deleteAlert({ mint, token })
  }
  clearAlert(mint)
}

export function clearAlert(mint: string) {
  removeAlert(mint)
  void renderAlertWidgets().catch(console.warn)
}

export async function resendAlerts() {
  const alerts = getAlerts().filter(({ hitPrice }) => hitPrice === undefined)
  if (!ALERTS_URL || alerts.length === 0) {
    return
  }
  const token = await getDeviceToken()
  for (const alert of alerts.filter((item) => item.token !== token)) {
    await postAlert({ ...alert, token })
    const current = getAlerts().find(({ mint }) => mint === alert.mint)
    if (current?.target === alert.target && current.hitPrice === undefined) {
      setAlert({ ...current, token })
    }
  }
}
