import Ionicons from '@expo/vector-icons/Ionicons'
import { isAddress } from '@solana/kit'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Clipboard from 'expo-clipboard'
import { useEffect, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import type { PortfolioSnapshot } from '@/features/portfolio/data-access/coingecko-portfolio'
import { getCachedSnapshot, getWatchedAddress } from '@/features/portfolio/data-access/portfolio-store'
import { useTrackPortfolio } from '@/features/portfolio/data-access/use-track-portfolio'
import { PortfolioAllocationChart } from '@/features/portfolio/ui/portfolio-allocation-chart'
import { PortfolioValueChart } from '@/features/portfolio/ui/portfolio-value-chart'
import { formatSignedUsd, formatTime } from '@/features/portfolio/util/format-portfolio'
import { pinPortfolioWidget } from '@/features/portfolio/widget/widget-task-handler'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { formatError } from '@/features/wallet/util/format-error'
import { WalletUiStatusAlert } from '@/features/wallet/ui/wallet-ui-status-alert'

function changeColor(value: number) {
  if (value === 0) {
    return '#6B7280'
  }
  return value > 0 ? '#16A34A' : '#DC2626'
}

export function PortfolioFeature() {
  const [snapshot, setSnapshot] = useState<PortfolioSnapshot | null>(() => getCachedSnapshot())
  const [isEditing, setIsEditing] = useState(() => getWatchedAddress() === null)
  const [missingAddress] = useState(() => (getCachedSnapshot() ? null : getWatchedAddress()))
  const { tintColor } = useTheme()
  const track = useTrackPortfolio()
  const { mutate } = track
  const isLoadingFirst = !isEditing && !snapshot && (track.isIdle || track.isPending)

  useEffect(() => {
    if (missingAddress) {
      mutate(missingAddress, { onSuccess: () => setSnapshot(getCachedSnapshot()) })
    }
  }, [missingAddress, mutate])

  function trackAddress(address: string) {
    mutate(address, {
      onSuccess: () => {
        setSnapshot(getCachedSnapshot())
        setIsEditing(false)
      },
    })
  }

  return (
    <ShellUiPage>
      {isLoadingFirst ? (
        <Card className="w-full items-center gap-3 p-6">
          <ActivityIndicator color={tintColor} />
          <Text className="text-sm text-neutral-500 dark:text-neutral-400">Loading portfolio…</Text>
        </Card>
      ) : isEditing || !snapshot ? (
        <PortfolioWalletPicker
          error={track.error}
          initialAddress={getWatchedAddress()}
          isPending={track.isPending}
          onCancel={snapshot ? () => setIsEditing(false) : undefined}
          onSubmit={trackAddress}
        />
      ) : (
        <>
          <Card className="w-full p-4">
            <CardContent className="gap-3 px-0">
              <PortfolioWalletHeader
                isRefreshing={track.isPending}
                onChange={() => setIsEditing(true)}
                onRefresh={() => trackAddress(snapshot.address)}
                snapshot={snapshot}
              />
              <PortfolioValueChart snapshot={snapshot} />
              {track.isError ? (
                <WalletUiStatusAlert description={formatError(track.error)} status="danger" title="Refresh failed" />
              ) : null}
            </CardContent>
          </Card>

          <Card className="w-full p-4">
            <CardContent className="gap-3 px-0">
              <CardTitle className="text-lg font-bold">Allocation</CardTitle>
              <PortfolioAllocationChart snapshot={snapshot} />
            </CardContent>
          </Card>

          <Card className="w-full p-4">
            <CardContent className="flex-row gap-4 px-0">
              <PnlStat label="Realized PnL" value={snapshot.realizedPnlUsd} />
              <PnlStat label="Unrealized PnL" value={snapshot.unrealizedPnlUsd} />
            </CardContent>
          </Card>
        </>
      )}

      <PortfolioAddWidgetCard canPin={snapshot !== null} />
    </ShellUiPage>
  )
}

function PortfolioWalletHeader({
  isRefreshing,
  onChange,
  onRefresh,
  snapshot,
}: {
  isRefreshing: boolean
  onChange: () => void
  onRefresh: () => void
  snapshot: PortfolioSnapshot
}) {
  const { tintColor } = useTheme()

  return (
    <View className="flex-row items-center gap-2">
      <Ionicons color={tintColor} name="wallet-outline" size={18} />
      <View className="flex-1">
        <Text className="font-semibold text-neutral-900 dark:text-white">{ellipsify(snapshot.address, 4)}</Text>
        <Text className="text-xs text-neutral-500 dark:text-neutral-400">
          {isRefreshing ? 'Refreshing…' : `Updated ${formatTime(snapshot.updatedAt)}`}
        </Text>
      </View>
      <Button accessibilityLabel="Refresh" disabled={isRefreshing} onPress={onRefresh} size="icon" variant="ghost">
        <Ionicons color={tintColor} name="refresh" size={18} />
      </Button>
      <Button onPress={onChange} size="sm" variant="outline">
        <Text>Change</Text>
      </Button>
    </View>
  )
}

function PnlStat({ label, value }: { label: string; value: number }) {
  return (
    <View className="flex-1 gap-1">
      <Text className="text-xs text-neutral-500 dark:text-neutral-400">{label}</Text>
      <Text className="text-lg font-bold" style={{ color: changeColor(value) }}>
        {formatSignedUsd(value)}
      </Text>
    </View>
  )
}

function PortfolioWalletPicker({
  error,
  initialAddress,
  isPending,
  onCancel,
  onSubmit,
}: {
  error: Error | null
  initialAddress: string | null
  isPending: boolean
  onCancel?: () => void
  onSubmit: (address: string) => void
}) {
  const { account } = useMobileWallet()
  const [address, setAddress] = useState(() => initialAddress ?? account?.address ?? '')
  const trimmed = address.trim()
  const isValid = isAddress(trimmed)

  return (
    <Card className="w-full p-4">
      <CardContent className="gap-3 px-0">
        <CardTitle className="text-xl font-bold">Wallet to track</CardTitle>
        <CardDescription>
          Any Solana mainnet address. You get a value chart here, and the home-screen widget shows its value, 24h move,
          PnL and top holdings.
        </CardDescription>
        {account && account.address !== trimmed ? (
          <Button disabled={isPending} onPress={() => onSubmit(account.address)}>
            <Ionicons color="white" name="flash-outline" size={18} />
            <Text>Track connected wallet ({ellipsify(account.address, 4)})</Text>
          </Button>
        ) : null}
        <Input
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={setAddress}
          onSubmitEditing={() => isValid && onSubmit(trimmed)}
          placeholder="Solana address"
          returnKeyType="go"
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
          <Button className="flex-1" disabled={!isValid || isPending} onPress={() => onSubmit(trimmed)}>
            <Text>{isPending ? 'Loading…' : 'Track'}</Text>
          </Button>
        </View>
        {onCancel ? (
          <Button onPress={onCancel} variant="ghost">
            <Text>Cancel</Text>
          </Button>
        ) : null}
        {error ? (
          <WalletUiStatusAlert description={formatError(error)} status="danger" title="Could not load portfolio" />
        ) : null}
      </CardContent>
    </Card>
  )
}

function PortfolioAddWidgetCard({ canPin }: { canPin: boolean }) {
  const { tintColor } = useTheme()
  const [pinUnsupported, setPinUnsupported] = useState(false)

  return (
    <Card className="w-full p-4">
      <CardContent className="gap-3 px-0">
        <View className="flex-row items-center gap-2">
          <Ionicons color={tintColor} name="phone-portrait-outline" size={20} />
          <CardTitle className="flex-1 text-lg font-bold">Home-screen widget</CardTitle>
        </View>
        <CardDescription>
          {pinUnsupported
            ? 'Your launcher can’t add widgets from apps. Long-press your home screen → Widgets → Tape → Solana Portfolio.'
            : 'Refreshes every 30 minutes, or tap ⟳ on the widget. Tap the widget to come back here.'}
        </CardDescription>
        {canPin && !pinUnsupported ? (
          <Button onPress={() => void pinPortfolioWidget().then((pinned) => setPinUnsupported(!pinned))}>
            <Ionicons color="white" name="add-circle-outline" size={18} />
            <Text>Add to home screen</Text>
          </Button>
        ) : null}
      </CardContent>
    </Card>
  )
}
