import { useMutation } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useState } from 'react'
import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { cancelAlert, saveAlert } from '@/features/alerts/data-access/alert-actions'
import type { PriceAlert } from '@/features/alerts/data-access/alert-store'
import { openNotificationSettings } from '@/features/alerts/util/open-notification-settings'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { formatPrice } from '@/features/memes/util/format-meme'
import { useBalance } from '@/features/trade/data-access/use-trade'
import { TradeUiModal } from '@/features/trade/ui/trade-ui-modal'
import { TradeUiChoices } from '@/features/trade/ui/trade-ui-quote'
import { getSpendable } from '@/features/trade/util/trade-plan'
import { logError } from '@/lib/debug-log'
import { showToast } from '@/lib/toast'

const CHOICES = [
  { label: '−20%', multiplier: 0.8 },
  { label: '−10%', multiplier: 0.9 },
  { label: '+10%', multiplier: 1.1 },
  { label: '+25%', multiplier: 1.25 },
  { label: '+50%', multiplier: 1.5 },
  { label: 'Double', multiplier: 2 },
]
const ROW_SIZE = 3

export function AlertSheet({
  alert,
  mint,
  onClose,
  priceUsd,
  symbol,
}: {
  alert: PriceAlert | undefined
  mint: string
  onClose: () => void
  priceUsd: number
  symbol: string
}) {
  const { account } = useMobileWallet()
  const { cluster } = useAppCluster()
  const { data: balance } = useBalance(cluster.id === 'solana:mainnet' ? account?.address : undefined, mint)
  const [choice, setChoice] = useState(3)
  const [from] = useState(priceUsd)
  const target = from * CHOICES[choice].multiplier

  const {
    data: result,
    error,
    isPending,
    mutate,
    variables: action,
  } = useMutation({
    mutationFn: async (next: 'remove' | 'set') => {
      if (next === 'set') {
        const side = balance && getSpendable(mint, balance.amount) > 0n ? 'sell' : 'buy'
        return await saveAlert({ from, mint, side, symbol, target })
      }
      if (alert) {
        await cancelAlert(alert)
      }
      return 'removed'
    },
    onError: (error, next) => logError(`alert ${next}`, error),
    onSuccess: (next) => {
      if (next !== 'denied') {
        showToast(next === 'saved' ? `Alert set for ${formatPrice(target)}` : 'Alert removed')
        onClose()
      }
    },
  })
  const isDenied = result === 'denied'

  return (
    <TradeUiModal
      canClose={!isPending}
      footer={
        <>
          <View accessibilityLiveRegion="polite">
            {error ? <Text className="font-strong">{error.message}</Text> : null}
            {isDenied ? (
              <Text className="font-strong">
                Notifications are off, so an alert can’t reach you. Turn them on for Tape, then try again.
              </Text>
            ) : null}
          </View>
          {isDenied ? (
            <Button onPress={() => void openNotificationSettings()} variant="outline">
              <Text>Open notification settings</Text>
            </Button>
          ) : null}
          <View className="flex-row gap-2.5">
            {alert ? (
              <Button className="flex-1 px-2" disabled={isPending} onPress={() => mutate('remove')} variant="outline">
                <Text>{isPending && action === 'remove' ? 'Removing…' : 'Remove'}</Text>
              </Button>
            ) : null}
            <Button className="flex-1 px-2" disabled={isPending} onPress={() => mutate('set')}>
              <Text>{isPending && action === 'set' ? 'Setting…' : alert ? 'Change alert' : 'Set alert'}</Text>
            </Button>
          </View>
        </>
      }
      onClose={onClose}
      title={`${symbol} price alert`}
      visible
    >
      <Text adjustsFontSizeToFit className="font-display text-[46px] leading-[52px]" numberOfLines={1}>
        {formatPrice(target)}
      </Text>
      <View>
        <Text className="font-strong">Now {formatPrice(from)}</Text>
        {alert ? <Text>Your alert is set for {formatPrice(alert.target)}.</Text> : null}
      </View>
      <View className="gap-1.5">
        {[0, ROW_SIZE].map((start) => (
          <TradeUiChoices
            choices={CHOICES.slice(start, start + ROW_SIZE)}
            disabled={isPending}
            key={start}
            onSelect={(index) => setChoice(start + index)}
            selected={choice - start}
          />
        ))}
      </View>
      <Text className="text-[13px]">You’ll get a notification with a trade button. Nothing sells by itself.</Text>
    </TradeUiModal>
  )
}
