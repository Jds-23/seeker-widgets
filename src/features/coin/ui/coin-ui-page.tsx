import { useRouter } from 'expo-router'
import type { PropsWithChildren } from 'react'
import { ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

export function CoinUiPage({ children }: PropsWithChildren) {
  const { bottom, top } = useSafeAreaInsets()
  const router = useRouter()

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: top }}>
      <Button
        accessibilityLabel="Back"
        className="self-start px-5"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        variant="ghost"
      >
        <Text>← Back</Text>
      </Button>
      <ScrollView contentContainerClassName="gap-5 px-5" contentContainerStyle={{ paddingBottom: bottom + 20 }}>
        {children}
      </ScrollView>
    </View>
  )
}
