import { formatPrice } from './format-price'
import { clearGoogleAuth, type GoogleAuth } from './google-auth'
import type { Alert } from './types'

type PushResult = 'sent' | 'unregistered' | 'invalid' | 'failed'

interface FcmError {
  error?: { status?: string; details?: { errorCode?: string }[] }
}

export async function sendPush(
  auth: GoogleAuth,
  { token, mint, symbol, target, side }: Omit<Alert, 'isAbove'>,
  price: number,
  isDryRun = false,
): Promise<PushResult> {
  const message = {
    token,
    android: { priority: 'HIGH', ttl: '3600s' },
    data: {
      title: `${symbol} hit ${formatPrice(target)}`,
      message: `It’s now ${formatPrice(price)}. Your price alert just went off.`,
      channelId: 'price-alerts',
      categoryId: side === 'sell' ? 'price_alert_sell' : 'price_alert_buy',
      tag: `alert-${mint}`,
      body: JSON.stringify({ mint, price, target, side }),
    },
  }

  try {
    const response = await fetch(`https://fcm.googleapis.com/v1/projects/${auth.projectId}/messages:send`, {
      body: JSON.stringify({ message, validate_only: isDryRun }),
      headers: { authorization: `Bearer ${auth.accessToken}`, 'content-type': 'application/json' },
      method: 'POST',
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
    })
    if (response.ok) {
      await response.body?.cancel()
      return 'sent'
    }
    console.error(`FCM answered ${response.status}`)
    if (response.status === 401) {
      clearGoogleAuth()
    }

    const { error } = await response.json<FcmError>()
    const errorCode = error?.details?.find((detail) => detail.errorCode)?.errorCode
    if (response.status === 404 && errorCode === 'UNREGISTERED') {
      return 'unregistered'
    }
    if (response.status === 400 && error?.status === 'INVALID_ARGUMENT') {
      return 'invalid'
    }
    if (isDryRun && errorCode === 'SENDER_ID_MISMATCH') {
      return 'invalid'
    }
    return 'failed'
  } catch {
    console.error('FCM request failed')
    return 'failed'
  }
}
