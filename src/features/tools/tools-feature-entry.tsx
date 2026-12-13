import Ionicons from '@expo/vector-icons/Ionicons'
import { Link } from 'expo-router'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import type { ComponentProps } from 'react'
import { Pressable, View } from 'react-native'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'

type ToolIcon = ComponentProps<typeof Ionicons>['name']
type ToolItem = {
  description: string
  href: `/tools/${string}`
  icon: ToolIcon
  id: string
  summary: string
  title: string
}

const toolItems = [
  {
    description: 'Launch Board and Meme Stack: new launches, trending coins and movers on your home screen.',
    href: '/tools/memes',
    icon: 'layers-outline',
    id: 'memes',
    summary: 'Android home-screen widgets for meme coins.',
    title: 'Meme widgets',
  },
  {
    description: 'Track any Solana wallet on your home screen: value, 24h move, PnL and top holdings.',
    href: '/tools/portfolio',
    icon: 'pie-chart-outline',
    id: 'portfolio',
    summary: 'Android home-screen portfolio widget.',
    title: 'Portfolio widget',
  },
  {
    description: 'Crack open a fortune cookie and seal your fortune on-chain as a memo transaction.',
    href: '/tools/fortune',
    icon: 'sparkles-outline',
    id: 'fortune',
    summary: 'A fortune cookie that writes to the blockchain.',
    title: 'Fortune cookie',
  },
  {
    description: 'Run the example wallet requests for signing in, signing messages, and sending transactions.',
    href: '/tools/wallet-actions',
    icon: 'wallet-outline',
    id: 'wallet-actions',
    summary: 'Wallet examples for signing in, signing messages, and sending transactions.',
    title: 'Wallet actions',
  },
] as const satisfies readonly ToolItem[]

export function ToolsFeatureEntry() {
  const { tintColor } = useTheme()

  return (
    <ShellUiPage>
      {toolItems.map((item) => (
        <Link asChild href={item.href} key={item.id}>
          <Pressable accessibilityRole="button">
            <Card className="gap-2 p-5">
              <View className="flex-row items-center gap-2">
                <Ionicons color={tintColor} name={item.icon} size={22} />
                <CardTitle className="flex-1 text-xl font-bold">{item.title}</CardTitle>
                <Ionicons color={tintColor} name="chevron-forward" size={18} />
              </View>
              <CardDescription className="leading-relaxed">{item.description}</CardDescription>
            </Card>
          </Pressable>
        </Link>
      ))}
    </ShellUiPage>
  )
}
