import { Link } from 'expo-router'
import { type ReactNode, useState } from 'react'
import { Image, type ImageSourcePropType, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { pinPortfolioWidget } from '@/features/portfolio/widget/widget-task-handler'
import { SearchFeature } from '@/features/search/search-feature'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { pinWidget } from '@/lib/snapshot-widget'

import { WIDGETS } from './util/widget-catalog'

export function MemeFeature() {
  return (
    <ShellUiPage contentClassName="pb-6">
      <SearchFeature>
        <View className="gap-12">
          {WIDGETS.map(({ name, ...widget }) => (
            <WidgetSection key={name} pin={() => pinWidget(name)} {...widget} />
          ))}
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
              volume and no known mint or freeze authority. That doesn’t make a coin safe. New launches and Winners
              aren’t safety-checked.
            </Text>
            <Text variant="muted">
              A big buy is at least $500 and 1% of the coin’s liquidity. Known bots are left out where detected.
            </Text>
            <Text variant="muted">Powered by CoinGecko API · GeckoTerminal</Text>
          </View>
        </View>
      </SearchFeature>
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
