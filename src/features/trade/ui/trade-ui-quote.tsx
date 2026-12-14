import { Pressable, useWindowDimensions, View } from 'react-native'

import { Text } from '@/components/ui/text'
import { CoinRow } from '@/features/coin/ui/coin-ui-row'
import type { JupiterOrder } from '@/features/trade/data-access/jupiter'
import {
  formatAmount,
  formatExactAmount,
  formatFees,
  formatPriceImpact,
  getPriceLoss,
} from '@/features/trade/util/format-trade'
import type { TradeAsset } from '@/features/trade/util/trade-plan'
import { cn } from '@/lib/utils'

const HIGH_PRICE_LOSS = 5
const LARGE_FONT_SCALE = 1.3

export function TradeUiChoices({
  choices,
  disabled,
  onSelect,
  selected,
}: {
  choices: { label: string }[]
  disabled: boolean
  onSelect: (index: number) => void
  selected: number
}) {
  const { fontScale } = useWindowDimensions()

  return (
    <View className="flex-row flex-wrap gap-1.5">
      {choices.map(({ label }, index) => (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled, selected: index === selected }}
          className={cn(
            'min-h-[50px] grow items-center justify-center rounded-[14px] px-1 py-1',
            fontScale > LARGE_FONT_SCALE ? 'basis-[40%]' : 'basis-0',
            index === selected ? 'bg-primary' : 'bg-secondary',
          )}
          disabled={disabled}
          key={label}
          onPress={() => onSelect(index)}
        >
          <Text className={cn('text-center font-strong text-[14px]', index === selected && 'text-primary-foreground')}>
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  )
}

export function TradeUiQuote({
  amount,
  balance,
  get,
  order,
  pay,
}: {
  amount: bigint | null
  balance: bigint | null
  get: TradeAsset
  order: JupiterOrder | null
  pay: TradeAsset
}) {
  const paid = order ? BigInt(order.inAmount) : amount

  return (
    <View>
      <CoinRow label="You pay" value={paid === null ? '—' : formatExactAmount(paid, pay)} />
      <CoinRow label="You get about" value={order ? formatAmount(BigInt(order.outAmount), get) : '—'} />
      <CoinRow
        label="You get at least"
        value={order?.transaction ? formatAmount(BigInt(order.otherAmountThreshold), get) : '—'}
      />
      <CoinRow label="Price impact" value={order ? formatPriceImpact(order) : '—'} />
      <CoinRow label="Fees" value={order ? formatFees(order) : '—'} />
      <CoinRow label="You have" value={balance === null ? '—' : formatAmount(balance, pay)} />
    </View>
  )
}

export function TradeUiPriceWarning({ order }: { order: JupiterOrder }) {
  const priceLoss = getPriceLoss(order)

  return priceLoss !== null && priceLoss >= HIGH_PRICE_LOSS ? (
    <Text className="font-strong text-destructive" role="alert">
      {`Warning: this trade moves the price against you. You lose about ${formatPriceImpact(order)} of its value.`}
    </Text>
  ) : null
}
