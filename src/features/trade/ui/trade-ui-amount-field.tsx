import { TextInput, View } from 'react-native'

import { Text } from '@/components/ui/text'
import type { TradeSide } from '@/features/trade/util/trade-plan'
import { COLORS, MUTED_COLORS } from '@/lib/look'

const MAX_LENGTH = 20

export function TradeUiAmountField({
  autoFocus,
  disabled,
  onChange,
  side,
  symbol,
  value,
}: {
  autoFocus: boolean
  disabled: boolean
  onChange: (value: string) => void
  side: TradeSide
  symbol: string
  value: string
}) {
  const buyPlaceholder = symbol === 'SOL' ? '0.2' : '25'

  return (
    <View className="min-h-[54px] flex-row items-center gap-2 rounded-[16px] border-2 border-foreground pr-4">
      <TextInput
        accessibilityLabel={side === 'buy' ? `Amount in ${symbol}` : 'Percent to sell'}
        autoComplete="off"
        autoFocus={autoFocus}
        className="min-h-[50px] flex-1 py-2 pl-3.5 font-strong text-[17px] text-foreground"
        cursorColor={COLORS.sheet.ink}
        editable={!disabled}
        keyboardType="decimal-pad"
        maxLength={MAX_LENGTH}
        onChangeText={onChange}
        placeholder={side === 'buy' ? buyPlaceholder : '33'}
        placeholderTextColor={MUTED_COLORS.light}
        value={value}
      />
      <Text className="font-strong">{side === 'buy' ? symbol : '%'}</Text>
    </View>
  )
}
