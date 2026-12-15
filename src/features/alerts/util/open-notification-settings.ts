import Constants from 'expo-constants'
import { Linking } from 'react-native'

export async function openNotificationSettings() {
  try {
    await Linking.sendIntent('android.settings.APP_NOTIFICATION_SETTINGS', [
      { key: 'android.provider.extra.APP_PACKAGE', value: Constants.expoConfig?.android?.package ?? '' },
    ])
  } catch {
    await Linking.openSettings()
  }
}
