import { clearInitialURL, getLinkingURL } from 'expo-linking'

export function redirectSystemPath({ initial, path }: { initial: boolean; path: string }) {
  const launchUrl = getLinkingURL()
  clearInitialURL()
  return initial ? (launchUrl ?? path) : path
}
