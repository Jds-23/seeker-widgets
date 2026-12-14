import { View } from 'react-native'

import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

import type { AddResult } from './use-add-widget'

export function OnboardingUiStatus({ message, strong = true }: { message?: string | null; strong?: boolean }) {
  return (
    <View accessibilityLiveRegion="polite">
      {message ? (
        <View className="mt-3.5 rounded-2xl border-2 border-foreground px-3.5 py-2.5">
          <Text className={cn(strong && 'font-strong')}>{message}</Text>
        </View>
      ) : null}
    </View>
  )
}

export function OnboardingUiAddStatus({ result, title }: { result: AddResult; title: string }) {
  if (result !== 'unsupported') {
    return <OnboardingUiStatus message={result === 'cancelled' ? 'Not added. Try again, or skip for now.' : null} />
  }
  return (
    <View>
      <OnboardingUiStatus message="Your launcher can’t add widgets from apps. Do it by hand:" strong={false} />
      <View className="mt-3 gap-1.5 pl-1">
        <Text>1. Long-press your home screen</Text>
        <Text>2. Tap Widgets, then Tape</Text>
        <Text>3. Drag {title} into place</Text>
      </View>
    </View>
  )
}
