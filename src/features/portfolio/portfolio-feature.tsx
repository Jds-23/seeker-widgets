import Ionicons from '@expo/vector-icons/Ionicons'
import { type Address, isAddress } from '@solana/kit'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Clipboard from 'expo-clipboard'
import { useEffect, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import type { PortfolioSnapshot } from '@/features/portfolio/data-access/coingecko-portfolio'
import {
  getWatchedAddress,
  useCachedSnapshot,
  useWatchedAddress,
} from '@/features/portfolio/data-access/portfolio-store'
import { useTrackPortfolio } from '@/features/portfolio/data-access/use-track-portfolio'
import { PortfolioValueChart } from '@/features/portfolio/ui/portfolio-value-chart'
import { formatTime } from '@/features/portfolio/util/format-portfolio'
import { isEmptyPortfolio } from '@/features/portfolio/util/is-empty-portfolio'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { isSkrInput, resolveWalletInput } from '@/features/wallet/data-access/resolve-wallet-input'
import { useGetPrimarySkrDomain } from '@/features/wallet/data-access/use-get-primary-skr-domain'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { formatError } from '@/features/wallet/util/format-error'
import { WalletUiStatusAlert } from '@/features/wallet/ui/wallet-ui-status-alert'

export function PortfolioFeature() {
  const watchedAddress = useWatchedAddress()
  const snapshot = useCachedSnapshot()
  const [isEditing, setIsEditing] = useState(() => getWatchedAddress() === null)
  const { tintColor } = useTheme()
  const track = useTrackPortfolio()
  const { mutate } = track
  const missingAddress = !isEditing && !snapshot ? watchedAddress : null

  useEffect(() => {
    if (missingAddress) {
      mutate(missingAddress)
    }
  }, [missingAddress, mutate])

  function trackAddress(address: string) {
    mutate(address, { onSuccess: () => setIsEditing(false) })
  }

  return (
    <ShellUiPage>
      {missingAddress && !track.isError ? (
        <View className="items-center gap-3 py-6">
          <ActivityIndicator color={tintColor} />
          <Text className="text-sm text-muted-foreground">Loading portfolio…</Text>
        </View>
      ) : isEditing || !snapshot ? (
        <PortfolioWalletPicker
          error={track.error}
          initialAddress={watchedAddress}
          isPending={track.isPending}
          onCancel={snapshot ? () => setIsEditing(false) : undefined}
          onSubmit={trackAddress}
        />
      ) : (
        <View className="gap-5">
          <PortfolioWalletHeader
            isRefreshing={track.isPending}
            onChange={() => setIsEditing(true)}
            onRefresh={() => trackAddress(snapshot.address)}
            snapshot={snapshot}
          />
          {isEmptyPortfolio(snapshot) ? <Text>No coins yet</Text> : <PortfolioValueChart snapshot={snapshot} />}
          {track.isError ? (
            <WalletUiStatusAlert description={formatError(track.error)} status="danger" title="Refresh failed" />
          ) : null}
          <Text className="text-sm text-muted-foreground">Powered by CoinGecko API · GeckoTerminal</Text>
        </View>
      )}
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
  const { data: skrDomain } = useGetPrimarySkrDomain(snapshot.address as Address)

  return (
    <View className="flex-row items-center gap-2">
      <Ionicons color={tintColor} name="wallet-outline" size={18} />
      <View className="flex-1">
        <Text className="font-strong">{skrDomain ?? ellipsify(snapshot.address, 4)}</Text>
        <Text className="text-xs text-muted-foreground">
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
  const { backgroundColor } = useTheme()
  const [address, setAddress] = useState(() => initialAddress ?? account?.address ?? '')
  const [isResolving, setIsResolving] = useState(false)
  const [resolveError, setResolveError] = useState<string | null>(null)
  const trimmed = address.trim()
  const isValid = isAddress(trimmed) || isSkrInput(trimmed)
  const isBusy = isPending || isResolving

  async function submit() {
    setIsResolving(true)
    setResolveError(null)
    try {
      const wallet = await resolveWalletInput(trimmed)
      onSubmit(wallet.address)
    } catch (caught) {
      setResolveError(formatError(caught))
    } finally {
      setIsResolving(false)
    }
  }

  function changeAddress(text: string) {
    setAddress(text)
    setResolveError(null)
  }

  return (
    <Card className="w-full border-t-0 pt-2">
      <CardContent className="gap-3">
        <CardTitle>Wallet to track</CardTitle>
        <CardDescription>
          Any Solana mainnet address or .skr name. You get its value chart here, and the Coin Stack widget on your home
          screen follows it.
        </CardDescription>
        {account && account.address !== trimmed ? (
          <Button disabled={isBusy} onPress={() => onSubmit(account.address)}>
            <Ionicons color={backgroundColor} name="flash-outline" size={18} />
            <Text>Track connected wallet ({ellipsify(account.address, 4)})</Text>
          </Button>
        ) : null}
        <Input
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={changeAddress}
          onSubmitEditing={() => isValid && !isBusy && void submit()}
          placeholder="Solana address or name.skr"
          returnKeyType="go"
          value={address}
        />
        {trimmed.length > 0 && !isValid ? (
          <Text className="text-sm text-destructive">Not a valid Solana address or .skr name</Text>
        ) : null}
        {resolveError ? <Text className="text-sm text-destructive">{resolveError}</Text> : null}
        <View className="flex-row gap-2">
          <Button
            className="flex-1"
            onPress={() => void Clipboard.getStringAsync().then((text) => changeAddress(text.trim()))}
            variant="outline"
          >
            <Text>Paste</Text>
          </Button>
          <Button className="flex-1" disabled={!isValid || isBusy} onPress={() => void submit()}>
            <Text>{isBusy ? 'Loading…' : 'Track'}</Text>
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
