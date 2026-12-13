import Ionicons from '@expo/vector-icons/Ionicons'
import type { SolanaClusterId } from '@wallet-ui/react-native-kit'
import { cn } from '@/lib/utils'
import { Pressable, View } from 'react-native'

import { StatusBadge } from '@/components/status-badge'
import { Text } from '@/components/ui/text'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'

export function AppClusterSwitcher({
  onSelectCluster,
  selectedClusterId,
}: {
  onSelectCluster?: (clusterId: SolanaClusterId) => void
  selectedClusterId?: SolanaClusterId
}) {
  const { cluster: activeCluster, clusters, setCluster } = useAppCluster()
  const selectedId = selectedClusterId ?? activeCluster.id

  return (
    <View className="gap-3">
      {clusters.map((cluster) => {
        const isActive = activeCluster.id === cluster.id
        const isSelected = selectedId === cluster.id

        return (
          <Pressable
            accessibilityRole="button"
            className={cn(
              'w-full flex-row items-center justify-between gap-3 rounded-2xl border px-4 py-3',
              isSelected
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                : 'border-neutral-200 bg-white dark:border-neutral-800 dark:bg-black',
            )}
            key={cluster.id}
            onPress={() => {
              onSelectCluster?.(cluster.id)

              if (cluster.isEnabled) {
                setCluster(cluster.id)
              }
            }}
          >
            <View className="flex-1 gap-1">
              <View className="flex-row items-center gap-2">
                <Text
                  className={cn(
                    'text-base font-semibold',
                    isSelected ? 'text-blue-700 dark:text-blue-300' : 'text-neutral-900 dark:text-white',
                  )}
                >
                  {cluster.label}
                </Text>
                {isActive ? <Ionicons color="#22C55E" name="checkmark-circle" size={16} /> : null}
              </View>
              <Text className="text-sm text-muted-foreground" numberOfLines={1}>
                {cluster.url || 'No RPC URL configured.'}
              </Text>
            </View>
            <ClusterStatusChip isActive={isActive} isEnabled={cluster.isEnabled} />
          </Pressable>
        )
      })}
    </View>
  )
}

function ClusterStatusChip({ isActive, isEnabled }: { isActive: boolean; isEnabled: boolean }) {
  if (isActive) {
    return <StatusBadge tone="success">Active</StatusBadge>
  }
  return isEnabled ? <StatusBadge>Ready</StatusBadge> : <StatusBadge tone="warning">Disabled</StatusBadge>
}
