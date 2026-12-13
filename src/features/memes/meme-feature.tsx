import Ionicons from '@expo/vector-icons/Ionicons'
import { type ComponentProps, useState } from 'react'
import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'

import { pinLaunchBoardWidget } from './widget/launch-board-task-handler'
import { pinMemeWidget } from './widget/meme-widget-task-handler'

export function MemeFeature() {
  return (
    <ShellUiPage>
      <AddWidgetCard
        description="New launchpad coins and how close they are to graduating. Tap a coin to open its chart, or the arrow to refresh."
        icon="rocket-outline"
        onPin={pinLaunchBoardWidget}
        title="Launch Board"
      />
      <AddWidgetCard
        description="Tap a tab to switch page, scroll for more, tap a coin to open its chart. Refreshes about every 30 minutes, or tap ⟳."
        icon="layers-outline"
        onPin={pinMemeWidget}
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
  onPin,
  title,
}: {
  description: string
  icon: ComponentProps<typeof Ionicons>['name']
  onPin: () => Promise<boolean>
  title: string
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
            ? `Your launcher can’t add widgets from apps. Long-press your home screen → Widgets → demo → ${title}.`
            : description}
        </CardDescription>
        {pinUnsupported ? null : (
          <Button
            accessibilityLabel={`Add ${title} to home screen`}
            onPress={() => void onPin().then((pinned) => setPinUnsupported(!pinned))}
          >
            <Ionicons color="white" name="add-circle-outline" size={18} />
            <Text>Add to home screen</Text>
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
