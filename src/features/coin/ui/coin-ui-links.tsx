import * as Linking from 'expo-linking'
import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useCoinSafety } from '@/features/coin/data-access/use-coin'

export function CoinUiLinks({ mint }: { mint: string }) {
  const { data } = useCoinSafety(mint)
  if (!data?.links.length) {
    return null
  }

  return (
    <View className="gap-1.5">
      <View className="flex-row flex-wrap gap-2">
        {data.links.map(({ label, url }) => (
          <Button
            accessibilityLabel={`Open ${label}`}
            className="grow"
            key={label}
            onPress={() => void Linking.openURL(url).catch(() => {})}
            size="sm"
            variant="outline"
          >
            <Text>{label}</Text>
          </Button>
        ))}
      </View>
      <Text className="text-[13px]">Added by the coin’s team. Not checked.</Text>
    </View>
  )
}
