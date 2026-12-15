import { formatPrice } from './format-price'
import { clearGoogleAuth, type GoogleAuth } from './google-auth'
import type { Alert } from './types'

export type PushResult = 'sent' | 'unregistered' | 'invalid' | 'failed'

export interface FcmMessage {
  token: string
  title: string
  message: string
  channelId: string
  categoryId: string
  tag: string
  body: string
  ttlSeconds: number
}

interface FcmError {
  error?: { status?: string; details?: { errorCode?: string }[] }
}

const PRICE_TTL_SECONDS = 900

export async function sendFcm(
  auth: GoogleAuth,
  { token, title, message, channelId, categoryId, tag, body, ttlSeconds }: FcmMessage,
  isDryRun = false,
): Promise<PushResult> {
  const fcmMessage = {
    token,
    android: { priority: 'HIGH', ttl: `${ttlSeconds}s` },
    data: { title, message, channelId, categoryId, tag, body },
  }

  try {
    const response = await fetch(`https://fcm.googleapis.com/v1/projects/${auth.projectId}/messages:send`, {
      body: JSON.stringify({ message: fcmMessage, validate_only: isDryRun }),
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

export function sendPush(
  auth: GoogleAuth,
  { token, id, mint, symbol, target, side }: Omit<Alert, 'isAbove'>,
  price: number,
  isDryRun = false,
): Promise<PushResult> {
  return sendFcm(
    auth,
    {
      token,
      title: `${symbol} hit ${formatPrice(target)}`,
      message: `It reached ${formatPrice(price)}. Tap to see the price now. Price via GeckoTerminal.`,
      channelId: 'price-alerts',
      categoryId: side === 'sell' ? 'price_alert_sell' : 'price_alert_buy',
      tag: `alert-${id}`,
      body: JSON.stringify({ kind: 'price', id, mint, price, target, side }),
      ttlSeconds: PRICE_TTL_SECONDS,
    },
    isDryRun,
  )
}
