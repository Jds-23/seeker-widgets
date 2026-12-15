import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { AppIdentity } from '@wallet-ui/react-native-kit'
import { MobileWalletProvider } from '@wallet-ui/react-native-kit'
import { PortalHost } from '@rn-primitives/portal'
import { View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import type { PropsWithChildren, ReactNode } from 'react'

import { useRefreshWidgetsOnOpen } from '@/features/core/data-access/use-refresh-widgets-on-open'
import { ClusterProvider, useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { createClusterProps } from '@/features/cluster/data-access/create-cluster-props'
import { ShellUiThemeStatusBar } from '@/features/shell/ui/shell-ui-theme-status-bar'
import { APP_SCHEME } from '@/lib/app-scheme'

const identity: AppIdentity = { name: 'Tape', uri: `${APP_SCHEME}://tape` }
const queryClient = new QueryClient()
const clusterConfig = createClusterProps()

export function AppProviders({ children }: { children: ReactNode }) {
  useRefreshWidgetsOnOpen()

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <ClusterProvider store={clusterConfig.store}>
          <AppWalletProviders>{children}</AppWalletProviders>
        </ClusterProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  )
}

function AppWalletProviders({ children }: PropsWithChildren) {
  const { cluster } = useAppCluster()

  return (
    <MobileWalletProvider cluster={cluster} identity={identity}>
      <View className="flex-1 bg-background">
        {children}
        <ShellUiThemeStatusBar />
        {/* Overlays from React Native Reusables (Select, Popover, ...) render here. */}
        <PortalHost />
      </View>
    </MobileWalletProvider>
  )
}
