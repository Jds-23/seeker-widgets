import { refreshAlertWidgets, renderAlertWidgets } from '@/features/alerts/widget/price-alert-task-handler'

import { getAlerts, type PriceAlert, removeAlertById, setAlert } from './alert-store'
import { ALERTS_URL, cleanSymbol, deleteAlert, postAlert } from './alerts-api'
import { getDeviceToken, getPushToken } from './push'

function createId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

export async function saveAlert(
  alert: Omit<PriceAlert, 'createdAt' | 'hitPrice' | 'id' | 'token'>,
): Promise<'denied' | 'saved'> {
  const push = await getPushToken()
  if (push.status === 'denied') {
    return 'denied'
  }
  const saved = {
    ...alert,
    createdAt: Date.now(),
    id: createId(),
    symbol: cleanSymbol(alert.symbol, alert.mint),
    token: push.token,
  }
  await postAlert(saved)
  setAlert(saved)
  void refreshAlertWidgets().catch(console.warn)
  return 'saved'
}

export async function cancelAlert({ hitPrice, id, mint, token }: PriceAlert) {
  if (hitPrice === undefined) {
    await deleteAlert({ id, mint, token })
  }
  clearAlert(id)
}

export function clearAlert(id: string) {
  removeAlertById(id)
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
    const current = getAlerts().find(({ id }) => id === alert.id)
    if (current?.target === alert.target && current.hitPrice === undefined) {
      setAlert({ ...current, token })
    }
  }
}
