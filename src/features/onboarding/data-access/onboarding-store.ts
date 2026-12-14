import { createMMKV } from 'react-native-mmkv'

const storage = createMMKV({ id: 'onboarding' })

const SEEN_KEY = 'seen'

export function hasSeenOnboarding(): boolean {
  return storage.getBoolean(SEEN_KEY) ?? false
}

export function setOnboardingSeen(): void {
  storage.set(SEEN_KEY, true)
}
