import { Stack } from 'expo-router/stack'

import { ClusterUiSelect } from '@/features/cluster/ui/cluster-ui-select'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiHeaderTitle } from '@/features/shell/ui/shell-ui-page-header'
import { WalletUiTheme } from '@/features/wallet/ui/wallet-ui-theme'
import { COLORS } from '@/lib/look'

export default function WalletLayout() {
  const { foregroundColor, navigationHeaderOptions } = useTheme()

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
          headerRight: () => (
            <WalletUiTheme>
              <ClusterUiSelect contentWidth={280} triggerClassName="min-w-36 rounded-xl px-3 py-2" />
            </WalletUiTheme>
          ),
          headerStyle: { backgroundColor: COLORS.wallet.bg },
          headerTintColor: COLORS.wallet.ink,
          headerTitle: () => <ShellUiHeaderTitle foregroundColor={COLORS.wallet.ink} title="Wallet" />,
          title: 'Wallet',
        }}
      />
      <Stack.Screen
        name="activity"
        options={{
          headerRight: () => <ClusterUiSelect contentWidth={280} triggerClassName="min-w-36 rounded-xl px-3 py-2" />,
          headerTitle: () => <ShellUiHeaderTitle foregroundColor={foregroundColor} title="Activity" />,
          title: 'Activity',
        }}
      />
    </Stack>
  )
}
