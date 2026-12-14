import { useRouter } from 'expo-router'
import type { PropsWithChildren, ReactNode } from 'react'
import { ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

export function CoinUiPage({ children, footer }: PropsWithChildren<{ footer?: ReactNode }>) {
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
      <ScrollView
        contentContainerClassName="gap-5 px-5"
        contentContainerStyle={{ paddingBottom: footer ? 20 : bottom + 20 }}
      >
        {children}
      </ScrollView>
      {footer ? (
        <View className="px-5 pt-3" style={{ paddingBottom: bottom + 12 }}>
          {footer}
        </View>
      ) : null}
    </View>
  )
}
