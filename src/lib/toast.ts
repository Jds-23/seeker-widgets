import { Alert, Platform, ToastAndroid } from 'react-native'

// React Native Reusables has no toast component; use the platform's native toast for short confirmations.
export function showToast(message: string, description?: string) {
  if (Platform.OS === 'android') {
    ToastAndroid.show(description ? `${message}: ${description}` : message, ToastAndroid.SHORT)
    return
  }
  Alert.alert(message, description)
}
