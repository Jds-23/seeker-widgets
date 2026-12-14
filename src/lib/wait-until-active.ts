import { AppState } from 'react-native'

export function waitUntilActive(): Promise<void> {
  return new Promise<void>((resolve) => {
    if (AppState.currentState === 'active') {
      resolve()
      return
    }
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        subscription.remove()
        resolve()
      }
    })
  })
}
