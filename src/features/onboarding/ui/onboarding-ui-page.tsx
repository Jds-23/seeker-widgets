import { StatusBar } from 'expo-status-bar'
import type { PropsWithChildren, ReactNode } from 'react'
import { ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Text } from '@/components/ui/text'
import { CoinUiTheme } from '@/features/coin/ui/coin-ui-theme'
import { WalletUiTheme } from '@/features/wallet/ui/wallet-ui-theme'
import { COLORS } from '@/lib/look'

type PageProps = PropsWithChildren<{ footer: ReactNode; tone: 'launch' | 'paper' | 'wallet' }>

export function OnboardingUiPage({ tone, ...props }: PageProps) {
  if (tone === 'launch') {
    return (
      <CoinUiTheme colors={COLORS.launch}>
        <PageBody {...props} />
      </CoinUiTheme>
    )
  }
  if (tone === 'wallet') {
    return (
      <WalletUiTheme>
        <StatusBar animated style="dark" />
        <PageBody {...props} />
      </WalletUiTheme>
    )
  }
  return <PageBody {...props} />
}

function PageBody({ children, footer }: Omit<PageProps, 'tone'>) {
  const { bottom, top } = useSafeAreaInsets()

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: top }}>
      <ScrollView contentContainerClassName="grow px-5 pb-3 pt-4">{children}</ScrollView>
      <View className="gap-2 px-5 pt-1.5" style={{ paddingBottom: bottom + 12 }}>
        {footer}
      </View>
    </View>
  )
}

export function OnboardingUiTitle({ children, description }: PropsWithChildren<{ description?: string }>) {
  return (
    <View className="gap-2.5">
      <Text className="font-display text-[33px] leading-9" role="heading" textBreakStrategy="balanced">
        {children}
      </Text>
      {description ? <Text>{description}</Text> : null}
    </View>
  )
}
