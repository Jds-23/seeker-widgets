import { View } from 'react-native'

import { Text } from '@/components/ui/text'

export function CoinRow({ label, value }: { label: string; value: string }) {
  return (
    <View accessible className="flex-row justify-between gap-3 border-t border-border py-2.5">
      <Text className="shrink text-[15px]">{label}</Text>
      <Text className="shrink text-right font-strong text-[15px]">{value}</Text>
    </View>
  )
}
