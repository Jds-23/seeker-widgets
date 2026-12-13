import type { SolanaClusterId } from '@wallet-ui/react-native-kit'
import { useRouter } from 'expo-router'
import type { Href } from 'expo-router'

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'

const CLUSTER_SETTINGS_VALUE = 'cluster-settings'
const SETTINGS_CLUSTER_HREF = '/settings/cluster' as Href

export function ClusterUiSelect({
  contentWidth = 'trigger',
  triggerClassName = 'w-full',
}: {
  contentWidth?: 'trigger' | number
  triggerClassName?: string
}) {
  const { cluster: activeCluster, clusters, setCluster } = useAppCluster()
  const router = useRouter()

  return (
    <Select
      onValueChange={(option) => {
        if (!option) {
          return
        }
        if (option.value === CLUSTER_SETTINGS_VALUE) {
          router.push(SETTINGS_CLUSTER_HREF)
          return
        }
        const nextCluster = clusters.find((cluster) => cluster.id === option.value)
        if (nextCluster?.isEnabled) {
          setCluster(option.value as SolanaClusterId)
        }
      }}
      value={{ label: activeCluster.label, value: activeCluster.id }}
    >
      <SelectTrigger className={triggerClassName}>
        <SelectValue placeholder="Select cluster" />
      </SelectTrigger>
      <SelectContent align="end" style={contentWidth === 'trigger' ? undefined : { width: contentWidth }}>
        <SelectGroup>
          <SelectLabel>Cluster</SelectLabel>
          {clusters.map((cluster) => (
            <SelectItem disabled={!cluster.isEnabled} key={cluster.id} label={cluster.label} value={cluster.id} />
          ))}
          <SelectSeparator />
          <SelectItem label="Cluster settings…" value={CLUSTER_SETTINGS_VALUE} />
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
