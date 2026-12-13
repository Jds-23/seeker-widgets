import '@/global.css'

import { isAddress } from '@solana/kit'
import * as Clipboard from 'expo-clipboard'
import { useState } from 'react'
import { ScrollView, View } from 'react-native'
import { WidgetPreview, type WidgetConfigurationScreenProps } from 'react-native-android-widget'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import { fetchPortfolio, type PortfolioSnapshot } from '@/features/portfolio/data-access/coingecko-portfolio'
import {
  getCachedSnapshot,
  getLastConnectedAddress,
  getWatchedAddress,
  setCachedSnapshot,
  setWatchedAddress,
} from '@/features/portfolio/data-access/portfolio-store'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { formatError } from '@/features/wallet/util/format-error'

import { PortfolioWidget } from './portfolio-widget'
import { themed } from './widget-task-handler'

const PREVIEW_WIDTH = 320
const PREVIEW_HEIGHT = 200

/**
 * Shown by Android when the widget is dropped on the home screen from the launcher's widget list.
 * Runs in its own activity, outside the app's providers, so the wallet adapter isn't available here.
 */
export function PortfolioWidgetConfigScreen({ renderWidget, setResult }: WidgetConfigurationScreenProps) {
  const { backgroundColor, theme } = useTheme()
  const watched = getWatchedAddress()
  const lastConnected = getLastConnectedAddress()
  const [address, setAddress] = useState(() => watched ?? lastConnected ?? '')
  const [snapshot, setSnapshot] = useState<PortfolioSnapshot | null>(() => getCachedSnapshot())
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const trimmed = address.trim()
  const isValid = isAddress(trimmed)
  const previewSnapshot = snapshot?.address === trimmed ? snapshot : null

  async function confirm(target: string) {
    setIsLoading(true)
    setError(null)
    try {
      setWatchedAddress(target)
      const fresh = await fetchPortfolio(target)
      setCachedSnapshot(fresh)
      setSnapshot(fresh)
      renderWidget(themed({ address: target, snapshot: fresh }))
      setResult('ok')
    } catch (caught) {
      setError(formatError(caught))
      setIsLoading(false)
    }
  }

  function pickAddress(target: string) {
    // Already tracked and cached: finish straight away. The widget refreshes on its own schedule.
    const cached = getCachedSnapshot()
    if (target === watched && cached) {
      renderWidget(themed({ address: target, snapshot: cached }))
      setResult('ok')
      return
    }
    void confirm(target)
  }

  return (
    <ScrollView
      contentContainerClassName="gap-4 p-5 pt-12"
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor, flex: 1 }}
    >
      <Text className="text-2xl font-bold text-neutral-900 dark:text-white">Solana Portfolio</Text>
      <Text className="text-neutral-500 dark:text-neutral-400">Choose the wallet this widget tracks.</Text>

      <View className="items-center">
        <WidgetPreview
          height={PREVIEW_HEIGHT}
          renderWidget={() => (
            <PortfolioWidget
              address={trimmed || null}
              error={error}
              isRefreshing={isLoading}
              snapshot={previewSnapshot}
              theme={theme}
            />
          )}
          width={PREVIEW_WIDTH}
        />
      </View>

      {watched ? (
        <Button disabled={isLoading} onPress={() => pickAddress(watched)}>
          <Text>Keep tracking {ellipsify(watched, 4)}</Text>
        </Button>
      ) : null}
      {lastConnected && lastConnected !== watched ? (
        <Button
          disabled={isLoading}
          onPress={() => pickAddress(lastConnected)}
          variant={watched ? 'outline' : 'default'}
        >
          <Text>Use connected wallet {ellipsify(lastConnected, 4)}</Text>
        </Button>
      ) : null}

      <View className="gap-2">
        <Text className="text-sm font-semibold text-neutral-900 dark:text-white">
          {watched || lastConnected ? 'Or another address' : 'Wallet address'}
        </Text>
        <Input
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={setAddress}
          placeholder="Solana address"
          value={address}
        />
        {trimmed.length > 0 && !isValid ? (
          <Text className="text-sm text-red-600">Not a valid Solana address</Text>
        ) : null}
        <View className="flex-row gap-2">
          <Button
            className="flex-1"
            onPress={() => void Clipboard.getStringAsync().then((text) => setAddress(text.trim()))}
            variant="outline"
          >
            <Text>Paste</Text>
          </Button>
          <Button className="flex-1" disabled={!isValid || isLoading} onPress={() => void confirm(trimmed)}>
            <Text>{isLoading ? 'Loading…' : 'Add widget'}</Text>
          </Button>
        </View>
      </View>

      {error ? <Text className="text-sm text-red-600">{error}</Text> : null}

      <Button onPress={() => setResult('cancel')} variant="ghost">
        <Text>Cancel</Text>
      </Button>
    </ScrollView>
  )
}
