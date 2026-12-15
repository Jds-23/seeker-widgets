import '@/global.css'

import { isAddress } from '@solana/kit'
import * as Clipboard from 'expo-clipboard'
import { StatusBar } from 'expo-status-bar'
import { useState } from 'react'
import { ScrollView, useWindowDimensions, View } from 'react-native'
import { WidgetPreview, type WidgetConfigurationScreenProps } from 'react-native-android-widget'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import { fetchPortfolio, type PortfolioSnapshot } from '@/features/portfolio/data-access/coingecko-portfolio'
import {
  clearWidgetWallet,
  getCachedSnapshot,
  getLastConnectedAddress,
  getWatchedAddress,
  getWidgetWallet,
  setCachedSnapshot,
  setWatchedAddress,
  setWidgetWallet,
} from '@/features/portfolio/data-access/portfolio-store'
import { isSkrInput, resolveWalletInput } from '@/features/wallet/data-access/resolve-wallet-input'
import { WalletUiTheme } from '@/features/wallet/ui/wallet-ui-theme'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { formatError } from '@/features/wallet/util/format-error'

import { refreshPortfolioWidget, renderCachedPortfolioWidgets, renderPortfolio } from './widget-task-handler'

const PREVIEW_MAX_WIDTH = 364
const PREVIEW_RATIO = 180 / 364
const SCREEN_PADDING = 20

/**
 * Shown by Android when the widget is dropped on the home screen from the launcher's widget list.
 * Runs in its own activity, outside the app's providers, so the wallet adapter isn't available here.
 */
export function PortfolioWidgetConfigScreen({ renderWidget, setResult, widgetInfo }: WidgetConfigurationScreenProps) {
  const { width: screenWidth } = useWindowDimensions()
  const previewWidth = Math.floor(Math.min(PREVIEW_MAX_WIDTH, screenWidth - SCREEN_PADDING * 2))
  const watched = getWatchedAddress()
  const lastConnected = getLastConnectedAddress()
  const followed = getWidgetWallet(widgetInfo.widgetId)
  const [mode, setMode] = useState<'follow' | 'mine'>(() => (followed ? 'follow' : 'mine'))
  const [followInput, setFollowInput] = useState(() => followed?.label ?? followed?.address ?? '')
  const [address, setAddress] = useState(() => watched ?? lastConnected ?? '')
  const [snapshot, setSnapshot] = useState<PortfolioSnapshot | null>(() => getCachedSnapshot())
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const trimmed = address.trim()
  const isValid = isAddress(trimmed)
  const previewSnapshot = snapshot?.address === trimmed ? snapshot : null
  const followTrimmed = followInput.trim()
  const isFollowValid = isAddress(followTrimmed) || isSkrInput(followTrimmed)
  const isFollowing = mode === 'follow'

  function finish(current: PortfolioSnapshot) {
    clearWidgetWallet(widgetInfo.widgetId)
    renderWidget(renderPortfolio(widgetInfo, { address: current.address, snapshot: current }))
    setResult('ok')
    void renderCachedPortfolioWidgets()
  }

  async function confirm(target: string) {
    setIsLoading(true)
    setError(null)
    try {
      setWatchedAddress(target)
      const fresh = await fetchPortfolio(target)
      setCachedSnapshot(fresh)
      setSnapshot(fresh)
      finish(fresh)
    } catch (caught) {
      setError(formatError(caught))
      setIsLoading(false)
    }
  }

  async function follow() {
    setIsLoading(true)
    setError(null)
    try {
      const wallet = await resolveWalletInput(followTrimmed)
      setWidgetWallet(widgetInfo.widgetId, wallet)
      await refreshPortfolioWidget(widgetInfo, renderWidget)
      setResult('ok')
    } catch (caught) {
      setError(formatError(caught))
      setIsLoading(false)
    }
  }

  function pickMode(next: 'follow' | 'mine') {
    setMode(next)
    setError(null)
  }

  function pickAddress(target: string) {
    // Already tracked and cached: finish straight away. The widget refreshes on its own schedule.
    const cached = getCachedSnapshot()
    if (target === watched && cached) {
      finish(cached)
      return
    }
    void confirm(target)
  }

  return (
    <WalletUiTheme>
      <ScrollView
        className="flex-1 bg-background"
        contentContainerClassName="gap-4 p-5 pt-12"
        keyboardShouldPersistTaps="handled"
      >
        <StatusBar style="dark" />
        <Text className="font-display text-[40px] leading-[44px]" role="heading">
          Coin Stack
        </Text>
        <Text>Choose the wallet this widget tracks.</Text>

        <View className="flex-row gap-2">
          <Button
            className="flex-1"
            disabled={isLoading}
            onPress={() => pickMode('mine')}
            variant={isFollowing ? 'outline' : 'default'}
          >
            <Text>My wallet</Text>
          </Button>
          <Button
            className="flex-1"
            disabled={isLoading}
            onPress={() => pickMode('follow')}
            variant={isFollowing ? 'default' : 'outline'}
          >
            <Text>Follow a wallet</Text>
          </Button>
        </View>

        <View className="items-center">
          <WidgetPreview
            height={Math.round(previewWidth * PREVIEW_RATIO)}
            renderWidget={(size) =>
              renderPortfolio(size, {
                address: (isFollowing ? followTrimmed : trimmed) || null,
                error,
                isRefreshing: isLoading,
                snapshot: isFollowing ? null : previewSnapshot,
              })
            }
            width={previewWidth}
          />
        </View>

        {isFollowing ? (
          <View className="gap-2">
            <Text className="font-strong">Wallet to follow</Text>
            <Input
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={(text) => {
                setFollowInput(text)
                setError(null)
              }}
              onSubmitEditing={() => isFollowValid && !isLoading && void follow()}
              placeholder="Solana address or name.skr"
              returnKeyType="go"
              value={followInput}
            />
            {followTrimmed.length > 0 && !isFollowValid ? (
              <Text className="text-sm text-destructive">Not a valid Solana address or .skr name</Text>
            ) : null}
            <View className="flex-row gap-2">
              <Button
                className="flex-1"
                onPress={() => void Clipboard.getStringAsync().then((text) => setFollowInput(text.trim()))}
                variant="outline"
              >
                <Text>Paste</Text>
              </Button>
              <Button className="flex-1" disabled={!isFollowValid || isLoading} onPress={() => void follow()}>
                <Text>{isLoading ? 'Loading…' : 'Save'}</Text>
              </Button>
            </View>
          </View>
        ) : (
          <>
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
              <Text className="font-strong">{watched || lastConnected ? 'Or another address' : 'Wallet address'}</Text>
              <Input
                autoCapitalize="none"
                autoCorrect={false}
                onChangeText={setAddress}
                placeholder="Solana address"
                value={address}
              />
              {trimmed.length > 0 && !isValid ? (
                <Text className="text-sm text-destructive">Not a valid Solana address</Text>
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
          </>
        )}

        {error ? <Text className="text-sm text-destructive">{error}</Text> : null}

        <Button onPress={() => setResult('cancel')} variant="ghost">
          <Text>Cancel</Text>
        </Button>
      </ScrollView>
    </WalletUiTheme>
  )
}
