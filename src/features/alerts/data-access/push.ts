import {
  addNotificationReceivedListener,
  AndroidImportance,
  getDevicePushTokenAsync,
  registerTaskAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationCategoryAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications'

import { logError } from '@/lib/debug-log'

import { ALERT_TASK } from './alert-task'
import { setUpRugAlarm } from './rug-channel'

const CHANNEL_ID = 'price-alerts'

export const TRADE_ACTION = 'trade'

export type PushToken = { status: 'denied' } | { status: 'granted'; token: string }

setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
})

addNotificationReceivedListener(({ request: { content, identifier, trigger } }) => {
  if (trigger && 'type' in trigger && trigger.type === 'push') {
    scheduleNotificationAsync({
      content: {
        body: content.body,
        categoryIdentifier: content.categoryIdentifier ?? undefined,
        data: content.data,
        title: content.title,
      },
      identifier,
      trigger: { channelId: CHANNEL_ID },
    }).catch(console.warn)
  }
})

function setTradeCategory(identifier: string, buttonTitle: string) {
  return setNotificationCategoryAsync(identifier, [
    { buttonTitle, identifier: TRADE_ACTION, options: { opensAppToForeground: true } },
  ])
}

export async function setUpPush(): Promise<void> {
  const results = await Promise.allSettled([
    setNotificationChannelAsync(CHANNEL_ID, { importance: AndroidImportance.HIGH, name: 'Price alerts' }),
    setTradeCategory('price_alert_sell', 'Sell half'),
    setTradeCategory('price_alert_buy', 'Buy'),
    registerTaskAsync(ALERT_TASK),
    setUpRugAlarm(),
  ])
  for (const result of results) {
    if (result.status === 'rejected') {
      console.warn(result.reason)
      logError('push setup', result.reason)
    }
  }
}

export async function getDeviceToken(): Promise<string> {
  try {
    const { data } = await getDevicePushTokenAsync()
    return data
  } catch (error) {
    logError('push token', error)
    throw new Error('Could not turn on notifications on this phone. Check your internet and try again.')
  }
}

export async function getPushToken(): Promise<PushToken> {
  await setUpPush()
  const { granted } = await requestPermissionsAsync()
  if (!granted) {
    return { status: 'denied' }
  }
  return { status: 'granted', token: await getDeviceToken() }
}
