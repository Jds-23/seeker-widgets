import type { SolanaClusterId } from '@wallet-ui/react-native-kit'
import { cn } from '@/lib/utils'
import { CircleCheck } from 'lucide-react-native'
import { Pressable, View } from 'react-native'

import { StatusBadge } from '@/components/status-badge'
import { Icon } from '@/components/ui/icon'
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
              'w-full flex-row items-center justify-between gap-3 rounded-[17px] border-2 px-4 py-3',
              isSelected ? 'border-foreground' : 'border-border',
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
                <Text className="font-strong">{cluster.label}</Text>
                {isActive ? <Icon as={CircleCheck} className="size-4 text-success" /> : null}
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
