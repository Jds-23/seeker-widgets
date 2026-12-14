import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

import type { AddResult } from './use-add-widget'

export function OnboardingUiAddActions({
  isAdding,
  label,
  onAdd,
  onFinish,
  result,
}: {
  isAdding: boolean
  label: string
  onAdd: () => void
  onFinish: () => void
  result: AddResult
}) {
  if (result === 'unsupported') {
    return (
      <Button onPress={onFinish}>
        <Text>Done</Text>
      </Button>
    )
  }
  return (
    <>
      <Button disabled={isAdding} onPress={onAdd}>
        <Text>{result === 'cancelled' ? 'Try again' : label}</Text>
      </Button>
      <Button onPress={onFinish} variant="ghost">
        <Text>Skip</Text>
      </Button>
    </>
  )
}
