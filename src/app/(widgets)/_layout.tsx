import { Stack } from 'expo-router/stack'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiHeaderTitle } from '@/features/shell/ui/shell-ui-page-header'

export const unstable_settings = { anchor: 'index' }

export default function WidgetsLayout() {
  const { foregroundColor, navigationHeaderOptions, tintColor } = useTheme()

  return (
    <Stack
      screenOptions={{
        gestureEnabled: true,
        ...navigationHeaderOptions,
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          headerTitle: () => (
            <ShellUiHeaderTitle
              foregroundColor={foregroundColor}
              icon="layers-outline"
              tintColor={tintColor}
              title="Widgets"
            />
          ),
          title: 'Widgets',
        }}
      />
      <Stack.Screen
        name="portfolio"
        options={{
          headerTitle: () => (
            <ShellUiHeaderTitle
              foregroundColor={foregroundColor}
              icon="pie-chart-outline"
              tintColor={tintColor}
              title="Portfolio"
            />
          ),
          title: 'Portfolio',
        }}
      />
    </Stack>
  )
}
