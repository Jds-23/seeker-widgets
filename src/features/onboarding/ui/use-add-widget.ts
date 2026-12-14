import { useState } from 'react'

import { addWidget } from '@/lib/snapshot-widget'

export type AddResult = 'cancelled' | 'unsupported' | null

export function useAddWidget(onAdded: (name: string) => void) {
  const [isAdding, setIsAdding] = useState(false)
  const [result, setResult] = useState<AddResult>(null)

  async function add(name: string) {
    setResult(null)
    setIsAdding(true)
    const next = await addWidget(name).catch(() => 'cancelled' as const)
    setIsAdding(false)
    if (next === 'added') {
      onAdded(name)
    } else {
      setResult(next)
    }
  }

  function clearCancelled() {
    setResult((current) => (current === 'cancelled' ? null : current))
  }

  return { add, clearCancelled, isAdding, result }
}
