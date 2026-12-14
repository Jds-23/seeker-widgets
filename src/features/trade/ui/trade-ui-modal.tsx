import type { PropsWithChildren } from 'react'
import { Modal, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ScopedVariables } from 'uniwind'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { CHANGE_COLORS, COLORS, LINE_COLORS, SHEET_CHIP_COLOR } from '@/lib/look'

const { bg, ink } = COLORS.sheet

const sheetVariables = {
  '--color-accent': SHEET_CHIP_COLOR,
  '--color-accent-foreground': ink,
  '--color-background': bg,
  '--color-border': LINE_COLORS.sheet,
  '--color-card': bg,
  '--color-card-foreground': ink,
  '--color-destructive': CHANGE_COLORS.light.down,
  '--color-foreground': ink,
  '--color-muted-foreground': ink,
  '--color-primary': ink,
  '--color-primary-foreground': bg,
  '--color-secondary': SHEET_CHIP_COLOR,
  '--color-secondary-foreground': ink,
}

export function TradeUiModal({
  canClose,
  children,
  onClose,
  title,
  visible,
}: PropsWithChildren<{ canClose: boolean; onClose: () => void; title: string; visible: boolean }>) {
  const { bottom } = useSafeAreaInsets()

  return (
    <Modal
      animationType="fade"
      navigationBarTranslucent
      onRequestClose={() => {
        if (canClose) {
          onClose()
        }
      }}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <ScopedVariables variables={sheetVariables}>
        <View className="flex-1 justify-end bg-[#000000aa]">
          <View
            accessibilityViewIsModal
            className="overflow-hidden rounded-t-[30px] bg-background"
            style={{ maxHeight: '92%' }}
          >
            <ScrollView
              contentContainerClassName="gap-3.5 px-5 pt-5"
              contentContainerStyle={{ paddingBottom: bottom + 20 }}
              style={{ flexGrow: 0 }}
            >
              <View className="min-h-11 flex-row items-center justify-between gap-3">
                <View accessibilityLiveRegion="polite" className="flex-1">
                  <Text className="font-display text-[25px] leading-8" role="heading">
                    {title}
                  </Text>
                </View>
                {canClose ? (
                  <Button className="-mr-3" onPress={onClose} size="sm" variant="ghost">
                    <Text>Close</Text>
                  </Button>
                ) : null}
              </View>
              {children}
            </ScrollView>
          </View>
        </View>
      </ScopedVariables>
    </Modal>
  )
}
