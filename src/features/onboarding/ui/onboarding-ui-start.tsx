import { useState } from 'react'
import { View } from 'react-native'

import { Text } from '@/components/ui/text'
import { WIDGETS } from '@/features/memes/util/widget-catalog'
import { LAUNCH_BOARD_WIDGET_NAME } from '@/features/memes/widget/launch-board-widget'

import { OnboardingUiAddActions } from './onboarding-ui-add-actions'
import { OnboardingUiCarousel } from './onboarding-ui-carousel'
import { OnboardingUiPage, OnboardingUiTitle } from './onboarding-ui-page'
import { OnboardingUiAddStatus } from './onboarding-ui-status'
import { useAddWidget } from './use-add-widget'

// The catalog leads with Big Wallets. Launch Board stays out of onboarding: brand new coins work against checking first.
const START_WIDGETS = WIDGETS.filter(({ name }) => name !== LAUNCH_BOARD_WIDGET_NAME)

export function OnboardingUiStart({ onAdded, onFinish }: { onAdded: (name: string) => void; onFinish: () => void }) {
  const [page, setPage] = useState(0)
  const { add, clearCancelled, isAdding, result } = useAddWidget(onAdded)
  const { description, name, title } = START_WIDGETS[page]

  function handlePageChange(next: number) {
    setPage(next)
    clearCancelled()
  }

  return (
    <OnboardingUiPage
      footer={
        <OnboardingUiAddActions
          isAdding={isAdding}
          label="Add to home screen"
          onAdd={() => void add(name)}
          onFinish={onFinish}
          result={result}
        />
      }
      tone="paper"
    >
      <OnboardingUiTitle description="No wallet needed. Swipe to see them all.">Start with a widget</OnboardingUiTitle>
      <OnboardingUiCarousel onPageChange={handlePageChange} page={page} widgets={START_WIDGETS} />
      {result === 'unsupported' ? null : (
        <View className="gap-1">
          <Text className="text-[25px] leading-8" variant="h3">
            {title}
          </Text>
          <Text>{description}</Text>
        </View>
      )}
      <OnboardingUiAddStatus result={result} title={title} />
    </OnboardingUiPage>
  )
}
