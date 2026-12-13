import type { ReactNode } from 'react'
import { View } from 'react-native'

import { Text } from '@/components/ui/text'

export function ShellUiPageHeader({
  description = null,
  icon = null,
  title,
}: {
  description?: ReactNode | string
  icon?: ReactNode
  title: string
}) {
  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-3">
        {icon}
        <Text className="flex-1 font-display text-[25px] leading-8">{title}</Text>
      </View>
      {typeof description === 'string' ? (
        <Text className="leading-6 text-muted-foreground">{description}</Text>
      ) : (
        description
      )}
    </View>
  )
}

export function ShellUiHeaderTitle({ foregroundColor, title }: { foregroundColor: string; title: string }) {
  return (
    <Text
      className="font-display text-[25px] leading-8"
      maxFontSizeMultiplier={1.4}
      numberOfLines={1}
      style={{ color: foregroundColor }}
    >
      {title}
    </Text>
  )
}
