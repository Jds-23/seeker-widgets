import Constants from 'expo-constants'
import * as Clipboard from 'expo-clipboard'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Link } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { Pressable, View } from 'react-native'

import { debugReport } from '@/lib/debug-log'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { ShellUiThemeSwitcher } from '@/features/shell/ui/shell-ui-theme-switcher'
import packageJson from '../../../package.json'
import { Text } from '@/components/ui/text'

type CopyStatus = 'copied' | 'failed' | 'idle'

export function SettingsFeatureEntry() {
  const { tintColor } = useTheme()
  const appName = Constants.expoConfig?.name ?? 'Tape'
  const appVersion = packageJson.version
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle')
  const resetTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimeout.current) {
        clearTimeout(resetTimeout.current)
      }
    }
  }, [])

  async function copyDebugInfo() {
    try {
      await Clipboard.setStringAsync(await debugReport())
      setCopyStatus('copied')
    } catch {
      setCopyStatus('failed')
    }
    if (resetTimeout.current) {
      clearTimeout(resetTimeout.current)
    }
    resetTimeout.current = setTimeout(() => setCopyStatus('idle'), 2000)
  }

  return (
    <ShellUiPage contentClassName="flex-1 justify-between gap-0">
      <View className="gap-6">
        <Link asChild href="/settings/cluster">
          <Pressable accessibilityRole="button">
            <Card className="gap-2">
              <View className="flex-row items-center gap-2">
                <Ionicons color={tintColor} name="server-outline" size={22} />
                <CardTitle className="flex-1">Cluster</CardTitle>
                <Ionicons color={tintColor} name="chevron-forward" size={18} />
              </View>
              <CardDescription className="leading-relaxed">RPC and wallet authorization target.</CardDescription>
            </Card>
          </Pressable>
        </Link>
        <ShellUiThemeSwitcher />
        <Card className="gap-2">
          <View className="flex-row items-center gap-2">
            <Ionicons color={tintColor} name="bug-outline" size={22} />
            <CardTitle className="flex-1">Debug info</CardTitle>
          </View>
          <CardDescription className="leading-relaxed">
            Copy details for the developer if something doesn&apos;t work.
          </CardDescription>
          <Button onPress={() => void copyDebugInfo()} variant="outline">
            <Text>
              {copyStatus === 'copied' ? 'Copied' : copyStatus === 'failed' ? 'Copy failed' : 'Copy debug info'}
            </Text>
          </Button>
        </Card>
      </View>
      <Text className="w-full py-3 text-center text-muted-foreground">{`${appName} v${appVersion}`}</Text>
    </ShellUiPage>
  )
}
