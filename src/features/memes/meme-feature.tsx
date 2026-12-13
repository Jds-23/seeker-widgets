import Ionicons from '@expo/vector-icons/Ionicons'
import { Link } from 'expo-router'
import { type ComponentProps, useState } from 'react'
import { Pressable, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { FRONT_PAGE_WIDGET_NAME } from '@/features/news/widget/front-page-widget'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { pinWidget } from '@/lib/snapshot-widget'

import { LAUNCH_BOARD_WIDGET_NAME } from './widget/launch-board-widget'
import { MEME_WIDGET_NAME } from './widget/meme-widget'

export function MemeFeature() {
  const { tintColor } = useTheme()

  return (
    <ShellUiPage>
      <Link asChild href="/portfolio">
        <Pressable accessibilityRole="button">
          <Card className="w-full gap-3 p-4">
            <View className="flex-row items-center gap-2">
              <Ionicons color={tintColor} name="pie-chart-outline" size={20} />
              <CardTitle className="flex-1 text-lg font-bold">Portfolio</CardTitle>
              <Ionicons color={tintColor} name="chevron-forward" size={18} />
            </View>
            <CardDescription>
              Track any Solana wallet on your home screen: value, 24h move, PnL and top holdings.
            </CardDescription>
          </Card>
        </Pressable>
      </Link>
      <AddWidgetCard
        description="Solana news and how SOL moved after it. Tap the story to read it, or the red banner to refresh. Make the widget shorter for a three-story ticker."
        icon="newspaper-outline"
        title="Front Page"
        widgetName={FRONT_PAGE_WIDGET_NAME}
      />
      <AddWidgetCard
        description="New launchpad coins and how close they are to graduating. Tap a coin to open its chart, or the arrow to refresh."
        icon="rocket-outline"
        widgetName={LAUNCH_BOARD_WIDGET_NAME}
        title="Launch Board"
      />
      <AddWidgetCard
        description="Tap a tab to switch page, scroll for more, tap a coin to open its chart. Refreshes about every 30 minutes, or tap ⟳."
        icon="layers-outline"
        widgetName={MEME_WIDGET_NAME}
        title="Meme Stack"
      />
      <Card className="w-full p-4">
        <CardContent className="gap-2 px-0">
          <CardTitle className="text-lg font-bold">How Trending is filtered</CardTitle>
          <CardDescription>
            Launchpad tokens with a GeckoTerminal trust score of 75+, $25K+ liquidity, $50K+ daily volume, and no known
            mint or freeze authority. This lowers the risk but doesn’t make a token safe. New launches aren’t
            safety-checked.
          </CardDescription>
        </CardContent>
      </Card>
    </ShellUiPage>
  )
}

function AddWidgetCard({
  description,
  icon,
  title,
  widgetName,
}: {
  description: string
  icon: ComponentProps<typeof Ionicons>['name']
  title: string
  widgetName: string
}) {
  const { tintColor } = useTheme()
  const [pinUnsupported, setPinUnsupported] = useState(false)

  return (
    <Card className="w-full p-4">
      <CardContent className="gap-3 px-0">
        <View className="flex-row items-center gap-2">
          <Ionicons color={tintColor} name={icon} size={20} />
          <CardTitle className="flex-1 text-lg font-bold">{title}</CardTitle>
        </View>
        <CardDescription>
          {pinUnsupported
            ? `Your launcher can’t add widgets from apps. Long-press your home screen → Widgets → Tape → ${title}.`
            : description}
        </CardDescription>
        {pinUnsupported ? null : (
          <Button
            accessibilityLabel={`Add ${title} to home screen`}
            onPress={() => void pinWidget(widgetName).then((pinned) => setPinUnsupported(!pinned))}
          >
            <Ionicons color="white" name="add-circle-outline" size={18} />
            <Text>Add to home screen</Text>
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
