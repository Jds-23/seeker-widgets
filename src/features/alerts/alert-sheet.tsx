import { useMutation } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useState } from 'react'
import { TextInput, View } from 'react-native'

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
import { COLORS, MUTED_COLORS } from '@/lib/look'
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
const DECIMAL_TEXT = /^\d*(?:[.,]\d*)?$/
const MAX_LENGTH = 20

function parseTypedPrice(text: string, now: number): { price: number | null; problem: string | null } {
  const clean = text.trim()
  if (!clean) {
    return { price: null, problem: null }
  }
  const price = Number(clean.replace(',', '.'))
  if (!DECIMAL_TEXT.test(clean) || !Number.isFinite(price)) {
    return { price: null, problem: 'Type a plain number, like 0.5.' }
  }
  if (price <= 0) {
    return { price: null, problem: 'Type a price above zero.' }
  }
  if (price === now) {
    return { price: null, problem: 'That’s the price now. Type a higher or lower one.' }
  }
  return { price, problem: null }
}

export function AlertSheet({
  alerts,
  mint,
  onClose,
  priceUsd,
  symbol,
}: {
  alerts: PriceAlert[]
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
  const [typed, setTyped] = useState('')
  const own = parseTypedPrice(typed, from)
  const target = own.price ?? from * CHOICES[choice].multiplier

  const {
    data: result,
    error,
    isPending,
    mutate,
    variables: action,
  } = useMutation({
    mutationFn: async (next: PriceAlert | 'set') => {
      if (next === 'set') {
        const side = balance && getSpendable(mint, balance.amount) > 0n ? 'sell' : 'buy'
        return await saveAlert({ from, mint, side, symbol, target })
      }
      await cancelAlert(next)
      return 'removed'
    },
    onError: (error, next) => logError(`alert ${next === 'set' ? 'set' : 'remove'}`, error),
    onSuccess: (next) => {
      if (next === 'saved') {
        showToast(`Alert set for ${formatPrice(target)}`)
        onClose()
      }
      if (next === 'removed') {
        showToast('Alert removed')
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
          <Button disabled={isPending || own.problem !== null} onPress={() => mutate('set')}>
            <Text>{isPending && action === 'set' ? 'Setting…' : 'Set alert'}</Text>
          </Button>
        </>
      }
      onClose={onClose}
      title={`${symbol} price alert`}
      visible
    >
      <Text adjustsFontSizeToFit className="font-display text-[46px] leading-[52px]" numberOfLines={1}>
        {formatPrice(target)}
      </Text>
      <Text className="font-strong">Now {formatPrice(from)}</Text>
      {alerts.length > 0 ? (
        <View className="gap-1.5">
          {alerts.map((alert) => (
            <View className="flex-row items-center gap-2.5" key={alert.id}>
              <Text className="flex-1 font-strong">
                {formatPrice(alert.target)} · {alert.target > alert.from ? 'above' : 'below'}
              </Text>
              <Button
                accessibilityLabel={`Remove alert for ${formatPrice(alert.target)}`}
                disabled={isPending}
                onPress={() => mutate(alert)}
                size="sm"
                variant="outline"
              >
                <Text>{isPending && action !== 'set' && action?.id === alert.id ? 'Removing…' : 'Remove'}</Text>
              </Button>
            </View>
          ))}
        </View>
      ) : null}
      <View className="gap-1.5">
        {[0, ROW_SIZE].map((start) => (
          <TradeUiChoices
            choices={CHOICES.slice(start, start + ROW_SIZE)}
            disabled={isPending}
            key={start}
            onSelect={(index) => {
              setChoice(start + index)
              setTyped('')
            }}
            selected={own.price === null ? choice - start : -1}
          />
        ))}
      </View>
      <View className="gap-1.5">
        <View className="min-h-[54px] flex-row items-center gap-2 rounded-[16px] border-2 border-foreground pr-4">
          <TextInput
            accessibilityLabel="Own price in dollars"
            autoComplete="off"
            className="min-h-[50px] flex-1 py-2 pl-3.5 font-strong text-[17px] text-foreground"
            cursorColor={COLORS.sheet.ink}
            editable={!isPending}
            keyboardType="decimal-pad"
            maxLength={MAX_LENGTH}
            onChangeText={setTyped}
            placeholder="Own price"
            placeholderTextColor={MUTED_COLORS.light}
            value={typed}
          />
          <Text className="font-strong">$</Text>
        </View>
        {own.problem ? (
          <Text accessibilityLiveRegion="polite" className="font-strong">
            {own.problem}
          </Text>
        ) : null}
      </View>
      <Text className="text-[13px]">You’ll get a notification with a trade button. Nothing sells by itself.</Text>
    </TradeUiModal>
  )
}
