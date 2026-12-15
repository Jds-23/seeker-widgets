import {
  clearLastNotificationResponse,
  dismissNotificationAsync,
  useLastNotificationResponse,
} from 'expo-notifications'
import { useRouter } from 'expo-router'
import { useEffect, useRef } from 'react'

import { resendAlerts } from '@/features/alerts/data-access/alert-actions'
import { setUpPush, TRADE_ACTION } from '@/features/alerts/data-access/push'
import { parseAlertPush } from '@/features/alerts/util/parse-alert-push'

export function AlertResponses() {
  const response = useLastNotificationResponse()
  const router = useRouter()
  const handledKey = useRef<string | null>(null)

  useEffect(() => {
    void setUpPush()
    resendAlerts().catch(console.warn)
  }, [])

  useEffect(() => {
    if (!response) {
      return
    }
    const { actionIdentifier, notification } = response
    const { content, identifier } = notification.request
    const key = `${identifier}:${notification.date}`
    clearLastNotificationResponse()
    if (handledKey.current === key) {
      return
    }
    handledKey.current = key
    dismissNotificationAsync(identifier).catch(console.warn)

    const push = parseAlertPush(content.data)
    if (push) {
      const { kind, mint, side } = push
      router.push({
        params:
          actionIdentifier !== TRADE_ACTION
            ? { mint }
            : kind === 'rug'
              ? { amount: '100', mint, trade: 'sell' }
              : { mint, trade: kind === 'whale' ? 'buy' : side },
        pathname: '/coin/[mint]',
      })
    }
  }, [response, router])

  return null
}
