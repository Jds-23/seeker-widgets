import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { turnWatchOn } from '@/features/alerts/data-access/watch-store'
import { openNotificationSettings } from '@/features/alerts/util/open-notification-settings'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { logError } from '@/lib/debug-log'

import { OnboardingUiPage, OnboardingUiTitle } from './onboarding-ui-page'
import { OnboardingUiStatus } from './onboarding-ui-status'

type Problem = { kind: 'denied' } | { kind: 'error'; message: string } | null

export function OnboardingUiAlarm({ onDone }: { onDone: () => void }) {
  const { tintColor } = useTheme()
  const [isBusy, setIsBusy] = useState(false)
  const [problem, setProblem] = useState<Problem>(null)

  async function handleTurnOn() {
    setIsBusy(true)
    setProblem(null)
    try {
      if ((await turnWatchOn()) === 'on') {
        onDone()
        return
      }
      setProblem({ kind: 'denied' })
    } catch (error) {
      logError('onboarding alarm', error)
      setProblem({ kind: 'error', message: error instanceof Error ? error.message : 'Something went wrong.' })
    }
    setIsBusy(false)
  }

  return (
    <OnboardingUiPage
      footer={
        <>
          {problem?.kind === 'denied' ? (
            <Button onPress={() => void openNotificationSettings()} variant="outline">
              <Text>Open notification settings</Text>
            </Button>
          ) : null}
          <Button disabled={isBusy} onPress={() => void handleTurnOn()}>
            <Text>{isBusy ? 'Turning on…' : problem ? 'Try again' : 'Turn on the alarm'}</Text>
          </Button>
          <Button onPress={onDone} variant="ghost">
            <Text>{problem ? 'Carry on without it' : 'Not now'}</Text>
          </Button>
        </>
      }
      tone="paper"
    >
      <View
        accessibilityElementsHidden
        className="grow items-center justify-center py-6"
        importantForAccessibility="no-hide-descendants"
      >
        <Ionicons color={tintColor} name="notifications-outline" size={120} />
      </View>
      <OnboardingUiStatus
        message={
          problem?.kind === 'denied'
            ? 'Notifications are off, so the alarm can’t reach you. Turn them on for Tape and try again, or carry on and switch it on later in Settings.'
            : problem?.kind === 'error'
              ? `${problem.message} You can also switch it on later in Settings.`
              : null
        }
      />
      <View className="pt-5">
        <OnboardingUiTitle description="Tape taps you when a coin you hold drops 30% in 5 minutes, or when a big wallet buys one. Only your coins. Android will ask to allow notifications.">
          Turn on the dump alarm
        </OnboardingUiTitle>
      </View>
    </OnboardingUiPage>
  )
}
