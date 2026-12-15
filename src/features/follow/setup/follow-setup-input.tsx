import { isAddress } from '@solana/kit'
import * as Clipboard from 'expo-clipboard'
import { useState } from 'react'
import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import { isSkrInput, resolveWalletInput, type WalletTarget } from '@/features/wallet/data-access/resolve-wallet-input'
import { formatError } from '@/features/wallet/util/format-error'

export function FollowSetupInput({
  initialValue = '',
  onSave,
}: {
  initialValue?: string
  onSave: (wallet: WalletTarget) => Promise<void>
}) {
  const [input, setInput] = useState(initialValue)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const trimmed = input.trim()
  const isValid = isAddress(trimmed) || isSkrInput(trimmed)

  async function save() {
    if (!isValid || isLoading) {
      return
    }
    setIsLoading(true)
    setError(null)
    try {
      await onSave(await resolveWalletInput(trimmed))
    } catch (caught) {
      setError(formatError(caught))
      setIsLoading(false)
    }
  }

  return (
    <View className="gap-2">
      <Text className="font-strong">Wallet to follow</Text>
      <Input
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={(text) => {
          setInput(text)
          setError(null)
        }}
        onSubmitEditing={() => void save()}
        placeholder="Solana address or name.skr"
        returnKeyType="go"
        value={input}
      />
      {trimmed.length > 0 && !isValid ? (
        <Text className="text-sm text-destructive">Not a valid Solana address or .skr name</Text>
      ) : null}
      <View className="flex-row gap-2">
        <Button
          className="flex-1"
          disabled={isLoading}
          onPress={() =>
            void Clipboard.getStringAsync().then((text) => {
              setInput(text.trim())
              setError(null)
            })
          }
          variant="outline"
        >
          <Text>Paste</Text>
        </Button>
        <Button className="flex-1" disabled={!isValid || isLoading} onPress={() => void save()}>
          <Text>{isLoading ? 'Loading…' : 'Save'}</Text>
        </Button>
      </View>
      {error ? <Text className="text-sm text-destructive">{error}</Text> : null}
    </View>
  )
}
