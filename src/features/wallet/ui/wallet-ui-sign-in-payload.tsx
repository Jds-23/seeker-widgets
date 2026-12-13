import type { SignInPayload } from '@wallet-ui/react-native-kit'
import { View } from 'react-native'

import { Text } from '@/components/ui/text'

export function WalletUiSignInPayload({ data, label }: { data: SignInPayload; label: string }) {
  return (
    <View className="gap-2 rounded-[17px] border border-border p-3">
      <Text className="font-strong text-sm">{label}</Text>
      <Text className="font-mono text-xs leading-5" selectable>
        {JSON.stringify(data, null, 2)}
      </Text>
    </View>
  )
}
