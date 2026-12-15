import Constants from 'expo-constants'
import * as Clipboard from 'expo-clipboard'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Link } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { Pressable, Switch, View } from 'react-native'

import { ALERTS_URL } from '@/features/alerts/data-access/alerts-api'
import { turnWatchOff, turnWatchOn, useWatchOn } from '@/features/alerts/data-access/watch-store'
import { openNotificationSettings } from '@/features/alerts/util/open-notification-settings'
import { debugReport, logError } from '@/lib/debug-log'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { ShellUiThemeSwitcher } from '@/features/shell/ui/shell-ui-theme-switcher'
import { Text } from '@/components/ui/text'

type CopyStatus = 'copied' | 'failed' | 'idle'

export function SettingsFeatureEntry() {
  const { tintColor } = useTheme()
  const appName = Constants.expoConfig?.name ?? 'Tape'
  const appVersion = Constants.expoConfig?.version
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
        {ALERTS_URL ? <WatchCard /> : null}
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
        <View className="gap-3">
          <Text accessibilityRole="header" className="text-sm text-muted-foreground">
            Advanced
          </Text>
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
        </View>
      </View>
      <Text className="w-full py-3 text-center text-muted-foreground">{`${appName} v${appVersion}`}</Text>
    </ShellUiPage>
  )
}

function WatchCard() {
  const { tintColor } = useTheme()
  const isOn = useWatchOn()
  const [isBusy, setIsBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  async function toggle(next: boolean) {
    setIsBusy(true)
    setProblem(null)
    try {
      if (next) {
        if ((await turnWatchOn()) === 'denied') {
          setProblem('denied')
        }
      } else {
        await turnWatchOff()
      }
    } catch (error) {
      logError('watch toggle', error)
      setProblem(error instanceof Error ? error.message : 'Something went wrong. Try again.')
    }
    setIsBusy(false)
  }

  return (
    <Card className="gap-2">
      <View className="flex-row items-center gap-2">
        <Ionicons color={tintColor} name="notifications-outline" size={22} />
        <CardTitle className="flex-1">Dump alarm for coins I hold</CardTitle>
        <Switch
          accessibilityLabel="Dump alarm for coins I hold"
          disabled={isBusy}
          onValueChange={(next) => void toggle(next)}
          value={isOn}
        />
      </View>
      <CardDescription className="leading-relaxed">
        A push when a coin you hold drops 30% in 5 minutes, or a big wallet buys it.
      </CardDescription>
      {problem ? (
        <View accessibilityLiveRegion="polite">
          <Text className="font-strong">
            {problem === 'denied'
              ? 'Notifications are off, so an alert can’t reach you. Turn them on for Tape, then try again.'
              : problem}
          </Text>
        </View>
      ) : null}
      {problem === 'denied' ? (
        <Button onPress={() => void openNotificationSettings()} variant="outline">
          <Text>Open notification settings</Text>
        </Button>
      ) : null}
    </Card>
  )
}
