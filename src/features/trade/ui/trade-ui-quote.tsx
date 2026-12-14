import { Pressable, View } from 'react-native'

import { Text } from '@/components/ui/text'
import { CoinRow } from '@/features/coin/ui/coin-ui-details'
import type { JupiterOrder } from '@/features/trade/data-access/jupiter'
import { formatAmount, formatFees, formatPriceImpact, getPriceLoss } from '@/features/trade/util/format-trade'
import type { TradeAsset } from '@/features/trade/util/trade-plan'
import { cn } from '@/lib/utils'

const HIGH_PRICE_LOSS = 5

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
  return (
    <View className="flex-row gap-2">
      {choices.map(({ label }, index) => (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled, selected: index === selected }}
          className={cn(
            'min-h-[50px] flex-1 items-center justify-center rounded-[14px] px-2 py-1',
            index === selected ? 'bg-primary' : 'bg-secondary',
          )}
          disabled={disabled}
          key={label}
          onPress={() => onSelect(index)}
        >
          <Text className={cn('text-center font-strong', index === selected && 'text-primary-foreground')}>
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
  const priceLoss = order && getPriceLoss(order)

  return (
    <View>
      <CoinRow
        label="You pay"
        value={order ? formatAmount(BigInt(order.inAmount), pay) : amount === null ? '—' : formatAmount(amount, pay)}
      />
      <CoinRow label="You get about" value={order ? formatAmount(BigInt(order.outAmount), get) : '—'} />
      <CoinRow
        label="You get at least"
        value={order?.transaction ? formatAmount(BigInt(order.otherAmountThreshold), get) : '—'}
      />
      <CoinRow label="Price impact" value={order ? formatPriceImpact(order) : '—'} />
      <CoinRow label="Fees" value={order ? formatFees(order) : '—'} />
      <CoinRow label="You have" value={balance === null ? '—' : formatAmount(balance, pay)} />
      {order && priceLoss !== null && priceLoss >= HIGH_PRICE_LOSS ? (
        <Text className="pt-2 font-strong text-destructive" role="alert">
          {`Warning: this trade moves the price against you. You lose about ${formatPriceImpact(order)} of its value.`}
        </Text>
      ) : null}
    </View>
  )
}
