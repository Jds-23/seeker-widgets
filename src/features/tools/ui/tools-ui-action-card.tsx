import { type ReactNode, useState } from 'react'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'

import { formatError } from '@/features/wallet/util/format-error'
import { ToolsUiStatusAlert } from '@/features/tools/ui/tools-ui-status-alert'

export type ToolsActionStatus = {
  description: string
  status: 'danger' | 'success'
  title: string
}

export function ToolsUiActionCard({
  actionLabel,
  defaultText,
  description,
  isLoading,
  onSubmit,
  renderExtra,
  title,
}: {
  actionLabel: string
  defaultText: string
  description: string
  isLoading: boolean
  onSubmit(text: string): Promise<ToolsActionStatus>
  renderExtra?: (text: string) => ReactNode
  title: string
}) {
  const [status, setStatus] = useState<ToolsActionStatus | null>(null)
  const [text, setText] = useState(defaultText)
  const submitDisabled = !text.trim() || isLoading

  return (
    <Card className="w-full gap-3 p-4">
      <CardContent className="px-0 gap-4">
        <View className="gap-1">
          <CardTitle className="text-xl font-bold">{title}</CardTitle>
          <CardDescription className="leading-relaxed">{description}</CardDescription>
        </View>
        {renderExtra?.(text)}
        <Input autoCapitalize="none" editable={!isLoading} onChangeText={setText} placeholder="Text" value={text} />
        {status ? <ToolsUiStatusAlert {...status} /> : null}
        <Button
          disabled={submitDisabled}
          variant="outline"
          onPress={async () => {
            const value = text.trim()
            if (!value || isLoading) {
              return
            }

            try {
              setStatus(null)
              setStatus(await onSubmit(value))
            } catch (error) {
              setStatus({
                description: formatError(error),
                status: 'danger',
                title: `${title} failed`,
              })
            }
          }}
        >
          <Text>{isLoading ? 'Working...' : actionLabel}</Text>
        </Button>
      </CardContent>
    </Card>
  )
}
