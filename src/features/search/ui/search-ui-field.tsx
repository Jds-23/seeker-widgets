import * as Clipboard from 'expo-clipboard'
import { type ComponentRef, useRef } from 'react'
import { TextInput, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

export function SearchUiField({ onChange, value }: { onChange: (text: string) => void; value: string }) {
  const input = useRef<ComponentRef<typeof TextInput>>(null)

  async function paste() {
    const text = await Clipboard.getStringAsync().catch(() => '')
    if (text.trim()) {
      onChange(text.trim())
    } else {
      input.current?.focus()
    }
  }

  return (
    <View className="flex-row items-center rounded-[17px] border-2 border-foreground p-1">
      <TextInput
        accessibilityLabel="Paste or search a coin"
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect={false}
        className="min-h-11 min-w-0 flex-1 px-3 py-2 font-sans text-base leading-5 text-foreground"
        onChangeText={onChange}
        placeholder="Paste or search a coin"
        placeholderTextColorClassName="accent-muted-foreground"
        ref={input}
        returnKeyType="search"
        value={value}
      />
      {value ? (
        <Button accessibilityLabel="Clear search" onPress={() => onChange('')} size="sm">
          <Text>Clear</Text>
        </Button>
      ) : (
        <Button accessibilityLabel="Paste a coin" onPress={() => void paste()} size="sm">
          <Text>Paste</Text>
        </Button>
      )}
    </View>
  )
}
