import { Link } from 'expo-router'
import { type ReactNode, useState } from 'react'
import { Image, type ImageSourcePropType, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { FRONT_PAGE_WIDGET_NAME } from '@/features/news/widget/front-page-widget'
import { pinPortfolioWidget } from '@/features/portfolio/widget/widget-task-handler'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { BIG_WALLETS_WIDGET_NAME } from '@/features/whales/widget/big-wallets-widget'
import { pinWidget } from '@/lib/snapshot-widget'

import { LAUNCH_BOARD_WIDGET_NAME } from './widget/launch-board-widget'
import { TRENDING_WIDGET_NAME } from './widget/trending-widget'
import { WINNERS_WIDGET_NAME } from './widget/winners-widget'

export function MemeFeature() {
  return (
    <ShellUiPage contentClassName="gap-12 pb-6">
      <WidgetSection
        aspectRatio={600 / 572}
        description="The top Solana story, and what SOL did after it."
        pin={() => pinWidget(FRONT_PAGE_WIDGET_NAME)}
        preview={require('@/assets/widget-preview/front-page.png')}
        previewLabel="Front Page widget with a Solana headline and a SOL price chart"
        title="Front Page"
      />
      <WidgetSection
        aspectRatio={600 / 572}
        description="Brand new coins, and how close each is to graduating."
        pin={() => pinWidget(LAUNCH_BOARD_WIDGET_NAME)}
        preview={require('@/assets/widget-preview/launch-board.png')}
        previewLabel="Launch Board widget with a list of new coins and their progress"
        title="Launch Board"
      />
      <WidgetSection
        aspectRatio={600 / 572}
        description="The four hottest Solana memes right now."
        pin={() => pinWidget(TRENDING_WIDGET_NAME)}
        preview={require('@/assets/widget-preview/trending.png')}
        previewLabel="Trending widget with four coins and how far each moved in 24 hours"
        title="Trending"
      />
      <WidgetSection
        aspectRatio={600 / 572}
        description="The day’s three biggest gains."
        pin={() => pinWidget(WINNERS_WIDGET_NAME)}
        preview={require('@/assets/widget-preview/winners.png')}
        previewLabel="Winners widget with the day’s top three coins on a podium"
        title="Winners"
      />
      <WidgetSection
        aspectRatio={600 / 572}
        description="Coins that big wallets bought in the last hour."
        pin={() => pinWidget(BIG_WALLETS_WIDGET_NAME)}
        preview={require('@/assets/widget-preview/big-wallets.png')}
        previewLabel="Big Wallets widget with three coins sized by how much big wallets bought"
        title="Big Wallets"
      />
      <WidgetSection
        aspectRatio={600 / 373}
        description="What a wallet is worth, and its top coins."
        pin={pinPortfolioWidget}
        preview={require('@/assets/widget-preview/portfolio.png')}
        previewLabel="Coin Stack widget with a wallet’s value and the logos of its top coins"
        title="Coin Stack"
      >
        <Link asChild href="/portfolio">
          <Button variant="outline">
            <Text>Track any wallet</Text>
          </Button>
        </Link>
      </WidgetSection>
      <View className="gap-2">
        <Text variant="muted">
          Trending only shows launchpad coins with a GeckoTerminal trust score of 75+, $25K+ liquidity, $50K+ daily
          volume and no known mint or freeze authority. That doesn’t make a coin safe. New launches and Winners aren’t
          safety-checked.
        </Text>
        <Text variant="muted">
          A big buy is at least $500 and 1% of the coin’s liquidity. Known bots are left out where detected.
        </Text>
        <Text variant="muted">Data provided by CoinGecko.</Text>
      </View>
    </ShellUiPage>
  )
}

function WidgetSection({
  aspectRatio,
  children,
  description,
  pin,
  preview,
  previewLabel,
  title,
}: {
  aspectRatio: number
  children?: ReactNode
  description: string
  pin: () => Promise<boolean>
  preview: ImageSourcePropType
  previewLabel: string
  title: string
}) {
  const [pinUnsupported, setPinUnsupported] = useState(false)

  return (
    <View className="gap-4">
      <View className="w-full overflow-hidden border border-border" style={{ aspectRatio, borderRadius: '8%' }}>
        <Image
          accessibilityLabel={previewLabel}
          accessible
          resizeMode="contain"
          source={preview}
          style={{ height: '100%', transform: [{ scale: 1.01 }], width: '100%' }}
        />
      </View>
      <View className="gap-1">
        <Text className="text-[25px] leading-8" variant="h3">
          {title}
        </Text>
        <Text className="text-muted-foreground">
          {pinUnsupported
            ? `Your launcher can’t add widgets from apps. Long-press your home screen → Widgets → Tape → ${title}.`
            : description}
        </Text>
      </View>
      {pinUnsupported ? null : (
        <Button
          accessibilityLabel={`Add ${title} to home screen`}
          onPress={() => void pin().then((pinned) => setPinUnsupported(!pinned))}
        >
          <Text>Add to home screen</Text>
        </Button>
      )}
      {children}
    </View>
  )
}
