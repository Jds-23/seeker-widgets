import { useRef } from 'react'
import { Pressable, ScrollView, type ScrollViewInstance, useWindowDimensions, View } from 'react-native'

import type { WIDGETS } from '@/features/memes/util/widget-catalog'
import { cn } from '@/lib/utils'

import { OnboardingUiPreview } from './onboarding-ui-preview'

const GAP = 10
const MAX_ITEM_WIDTH = 440
const SCREEN_PADDING = 40

export function OnboardingUiCarousel({
  onPageChange,
  page,
  widgets,
}: {
  onPageChange: (page: number) => void
  page: number
  widgets: typeof WIDGETS
}) {
  const scroll = useRef<ScrollViewInstance>(null)
  const { width } = useWindowDimensions()
  const itemWidth = Math.min(MAX_ITEM_WIDTH, Math.round((width - SCREEN_PADDING) * 0.92))
  const interval = itemWidth + GAP

  function handleScroll(offset: number) {
    const next = Math.max(0, Math.min(widgets.length - 1, Math.round(offset / interval)))
    if (next !== page) {
      onPageChange(next)
    }
  }

  return (
    <View>
      <ScrollView
        className="-mx-5 mt-4 grow-0"
        contentContainerClassName="px-5"
        contentContainerStyle={{ gap: GAP }}
        decelerationRate="fast"
        horizontal
        onScroll={({ nativeEvent }) => handleScroll(nativeEvent.contentOffset.x)}
        ref={scroll}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        snapToInterval={interval}
      >
        {widgets.map((widget) => (
          <View key={widget.name} style={{ width: itemWidth }}>
            <OnboardingUiPreview widget={widget} />
          </View>
        ))}
      </ScrollView>
      <View className="flex-row justify-center">
        {widgets.map(({ name, title }, index) => (
          <Pressable
            accessibilityLabel={title}
            accessibilityRole="button"
            accessibilityState={{ selected: index === page }}
            className="min-h-11 min-w-11 items-center justify-center"
            key={name}
            onPress={() => scroll.current?.scrollTo({ x: index * interval })}
          >
            <View className={cn('h-2 rounded-full bg-foreground', index === page ? 'w-6' : 'w-2 opacity-35')} />
          </Pressable>
        ))}
      </View>
    </View>
  )
}
