import { Image, View } from 'react-native'

import type { WIDGETS } from '@/features/memes/util/widget-catalog'

export function OnboardingUiPreview({ widget }: { widget: (typeof WIDGETS)[number] }) {
  return (
    <View
      className="w-full overflow-hidden border border-border"
      style={{ aspectRatio: widget.aspectRatio, borderRadius: '8%' }}
    >
      <Image
        accessibilityLabel={widget.previewLabel}
        accessible
        resizeMode="contain"
        source={widget.preview}
        style={{ height: '100%', transform: [{ scale: 1.01 }], width: '100%' }}
      />
    </View>
  )
}
