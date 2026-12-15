import { useMutation } from '@tanstack/react-query'
import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { saveAlert } from '@/features/alerts/data-access/alert-actions'
import { ALERTS_URL } from '@/features/alerts/data-access/alerts-api'
import { syncWatch, turnWatchOn } from '@/features/alerts/data-access/watch-store'
import { openNotificationSettings } from '@/features/alerts/util/open-notification-settings'
import { useCoin } from '@/features/coin/data-access/use-coin'
import { formatPrice } from '@/features/memes/util/format-meme'
import { getCachedSnapshot } from '@/features/portfolio/data-access/portfolio-store'
import type { TradeAsset } from '@/features/trade/util/trade-plan'
import { logError } from '@/lib/debug-log'

const ALERT_MULTIPLIER = 1.5

type WatchResult = { status: 'denied' } | { status: 'on'; target: number | null }

async function watchCoin({ mint, priceUsd, symbol }: TradeAsset & { priceUsd: number | null }): Promise<WatchResult> {
  if ((await turnWatchOn()) === 'denied') {
    return { status: 'denied' }
  }
  // The portfolio snapshot may not include the coin just bought yet.
  const held = getCachedSnapshot()?.holdings.map((holding) => holding.tokenAddress) ?? []
  await syncWatch([mint, ...held])
  if (priceUsd === null || priceUsd <= 0) {
    return { status: 'on', target: null }
  }
  const target = priceUsd * ALERT_MULTIPLIER
  const saved = await saveAlert({ from: priceUsd, mint, side: 'sell', symbol, target })
  return saved === 'denied' ? { status: 'denied' } : { status: 'on', target }
}

export function TradeWatchOffer({ coin }: { coin: TradeAsset }) {
  const { data } = useCoin(coin.mint)
  const priceUsd = data?.priceUsd ?? null
  const {
    data: result,
    error,
    isPending,
    mutate,
  } = useMutation({
    mutationFn: () => watchCoin({ ...coin, priceUsd }),
    onError: (error) => logError('trade watch', error),
  })

  if (!ALERTS_URL) {
    return null
  }
  if (result?.status === 'on') {
    return (
      <Text accessibilityLiveRegion="polite" className="font-strong">
        {result.target === null
          ? 'We’ll tap you if it dumps.'
          : `We’ll tap you at +50% (${formatPrice(result.target)}) or if it dumps.`}
      </Text>
    )
  }
  return (
    <View className="gap-2">
      <View accessibilityLiveRegion="polite">
        {error ? <Text className="font-strong">Couldn’t set that up. Check your internet and try again.</Text> : null}
        {result?.status === 'denied' ? (
          <Text className="font-strong">Notifications are off, so we can’t tap you. Turn them on for Tape.</Text>
        ) : null}
      </View>
      {result?.status === 'denied' ? (
        <Button onPress={() => void openNotificationSettings()} variant="outline">
          <Text>Open notification settings</Text>
        </Button>
      ) : null}
      <Button disabled={isPending} onPress={() => mutate()} variant="outline">
        <Text>{isPending ? 'Setting up…' : 'Watch this coin for me'}</Text>
      </Button>
    </View>
  )
}
