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

// Off: data-only. expo-notifications draws the push itself (with the Sell half / Sell all / Buy
// buttons from the client's categories) and runs the background task, also after a swipe-away.
// On: Android draws it from android.notification while Tape is in the background or killed. That
// survives OEMs that won't wake the app, but FCM has no category field, so there are no action
// buttons, and the background task (markHit, widget redraw) does not run.
const SYSTEM_NOTIFICATION = false

export async function sendFcm(
  auth: GoogleAuth,
  { token, title, message, channelId, categoryId, tag, body, ttlSeconds }: FcmMessage,
  isDryRun = false,
): Promise<PushResult> {
  const notification = { title, body: message, channel_id: channelId, tag }
  const fcmMessage = {
    token,
    android: {
      priority: 'HIGH',
      ttl: `${ttlSeconds}s`,
      ...(SYSTEM_NOTIFICATION ? { notification } : {}),
    },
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

// Firebase dry run: proves the token belongs to this app without showing anything.
export function checkToken(auth: GoogleAuth, token: string): Promise<PushResult> {
  return sendFcm(
    auth,
    {
      token,
      title: 'Tape',
      message: 'Watching your coins.',
      channelId: 'price-alerts',
      categoryId: 'price_alert_buy',
      tag: 'watch-check',
      body: '{}',
      ttlSeconds: 60,
    },
    true,
  )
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
