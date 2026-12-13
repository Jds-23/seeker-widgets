import Ionicons from '@expo/vector-icons/Ionicons'
import type { SolanaClusterId } from '@wallet-ui/react-native-kit'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { View } from 'react-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { AppClusterSwitcher } from '@/features/core/ui/app-cluster-switcher'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { Text } from '@/components/ui/text'

export function SettingsFeatureCluster() {
  const { cluster, clusters, resetClusters, updateClusterUrl } = useAppCluster()
  const { tintColor } = useTheme()
  const [selectedClusterId, setSelectedClusterId] = useState<SolanaClusterId>(cluster.id)
  const selectedCluster = clusters.find((item) => item.id === selectedClusterId) ?? clusters[0]
  const [draftUrls, setDraftUrls] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<string | null>(null)
  const url = selectedCluster ? (draftUrls[selectedCluster.id] ?? selectedCluster.url) : ''

  return (
    <ShellUiPage>
      <Card className="gap-4 p-5">
        <CardContent className="px-0 gap-1">
          <View className="flex-row items-center gap-2">
            <Ionicons color={tintColor} name="server-outline" size={22} />
            <CardTitle className="text-xl font-bold">Cluster</CardTitle>
          </View>
          <CardDescription className="leading-relaxed">RPC and wallet authorization target.</CardDescription>
        </CardContent>
        <AppClusterSwitcher
          onSelectCluster={(clusterId) => {
            setSelectedClusterId(clusterId)
            setStatus(null)
          }}
          selectedClusterId={selectedClusterId}
        />
      </Card>
      {selectedCluster ? (
        <Card className="gap-4 p-5">
          <CardContent className="px-0 gap-1">
            <View className="flex-row items-center gap-2">
              <Ionicons color={tintColor} name="link-outline" size={22} />
              <CardTitle className="text-xl font-bold">{selectedCluster.label} URL</CardTitle>
            </View>
            <CardDescription className="leading-relaxed">
              Leave the URL empty to use the default. Localhost has no default, so it stays disabled.
            </CardDescription>
          </CardContent>
          <Input
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            onChangeText={(value) => {
              setDraftUrls((current) => ({
                ...current,
                [selectedCluster.id]: value,
              }))
            }}
            placeholder="RPC URL"
            value={url}
          />
          {status ? <Text className="text-sm text-neutral-600 dark:text-neutral-300">{status}</Text> : null}
          <View className="gap-3">
            <Button
              variant="outline"
              onPress={() => {
                try {
                  updateClusterUrl(selectedCluster.id, url)
                  setDraftUrls((current) => {
                    const next = { ...current }
                    delete next[selectedCluster.id]
                    return next
                  })
                  setStatus(`${selectedCluster.label} URL updated.`)
                } catch (error) {
                  setStatus(error instanceof Error ? error.message : 'Unable to update cluster URL.')
                }
              }}
            >
              <Text>Update URL</Text>
            </Button>
            <Button
              variant="ghost"
              onPress={() => {
                resetClusters()
                setDraftUrls({})
                setStatus('Cluster settings reset to default.')
              }}
            >
              <Text>Reset to Default</Text>
            </Button>
          </View>
        </Card>
      ) : null}
    </ShellUiPage>
  )
}
