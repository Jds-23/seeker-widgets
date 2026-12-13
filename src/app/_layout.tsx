import '../global.css'

import Ionicons from '@expo/vector-icons/Ionicons'
import { usePathname } from 'expo-router'
import { Tabs } from 'expo-router/js-tabs'
import { AppProviders } from '@/features/core/data-access/app-providers'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { COLORS, FONTS, LINE_COLORS, MUTED_COLORS } from '@/lib/look'

export default function Layout() {
  return (
    <AppProviders>
      <AppTabs />
    </AppProviders>
  )
}

function AppTabs() {
  const { backgroundColor, lineColor, mutedColor, tintColor } = useTheme()
  const isWallet = usePathname() === '/wallet'

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor },
        tabBarActiveTintColor: tintColor,
        tabBarHideOnKeyboard: true,
        tabBarInactiveTintColor: mutedColor,
        tabBarLabelStyle: { fontFamily: FONTS.body, fontWeight: 'normal' },
        tabBarStyle: { backgroundColor, borderTopColor: lineColor, elevation: 0 },
      }}
    >
      <Tabs.Screen
        name="(widgets)"
        options={{
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons color={color as string} name={focused ? 'layers' : 'layers-outline'} size={size} />
          ),
          title: 'Widgets',
        }}
      />
      <Tabs.Screen
        name="wallet"
        options={{
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons color={color as string} name={focused ? 'wallet' : 'wallet-outline'} size={size} />
          ),
          title: 'Wallet',
          ...(isWallet && {
            tabBarActiveTintColor: COLORS.wallet.ink,
            tabBarInactiveTintColor: MUTED_COLORS.wallet,
            tabBarStyle: {
              backgroundColor: COLORS.wallet.bg,
              borderTopColor: LINE_COLORS.wallet,
              elevation: 0,
            },
          }),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons color={color as string} name={focused ? 'settings' : 'settings-outline'} size={size} />
          ),
          title: 'Settings',
        }}
      />
    </Tabs>
  )
}
