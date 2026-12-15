import {
  AndroidImportance,
  AndroidNotificationVisibility,
  setNotificationCategoryAsync,
  setNotificationChannelAsync,
} from 'expo-notifications'

import { TRADE_ACTION } from './push'

export async function setUpRugAlarm(): Promise<void> {
  await Promise.all([
    setNotificationChannelAsync('rug-alarm', {
      importance: AndroidImportance.MAX,
      lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
      name: 'Rug alarm',
      sound: 'default',
      vibrationPattern: [0, 500, 250, 500],
    }),
    setNotificationCategoryAsync('rug_alarm', [
      { buttonTitle: 'Sell all', identifier: TRADE_ACTION, options: { opensAppToForeground: true } },
    ]),
  ])
}
