import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { AppState } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { clearAlert } from '@/features/alerts/data-access/alert-actions'
import { useAlerts } from '@/features/alerts/data-access/alert-store'
import { ALERTS_URL } from '@/features/alerts/data-access/alerts-api'
import type { Coin } from '@/features/coin/data-access/coingecko-coin'
import { formatPrice } from '@/features/memes/util/format-meme'

import { AlertSheet } from './alert-sheet'

export function AlertButton({ coin: { mint, priceUsd, symbol } }: { coin: Coin }) {
  const { alert: openParam } = useLocalSearchParams<{ alert?: string }>()
  const alerts = useAlerts(mint)
  const isFocused = useIsFocused()
  const router = useRouter()
  const [isPressed, setIsPressed] = useState(false)
  const hitKey = alerts
    .filter(({ hitPrice }) => hitPrice !== undefined)
    .map(({ id }) => id)
    .join(',')
  const waiting = alerts.filter(({ hitPrice }) => hitPrice === undefined)

  useEffect(() => {
    if (!hitKey || !isFocused) {
      return
    }
    function clearWhenSeen() {
      if (AppState.currentState === 'active') {
        hitKey.split(',').forEach(clearAlert)
      }
    }
    clearWhenSeen()
    const subscription = AppState.addEventListener('change', clearWhenSeen)
    return () => subscription.remove()
  }, [hitKey, isFocused])

  if (!ALERTS_URL || !priceUsd) {
    return null
  }

  function handleClose() {
    setIsPressed(false)
    if (openParam) {
      router.setParams({ alert: undefined })
    }
  }

  return (
    <>
      <Button onPress={() => setIsPressed(true)} variant="outline">
        <Text>
          {waiting.length > 1
            ? `${waiting.length} alerts set`
            : waiting.length === 1
              ? `Alert set for ${formatPrice(waiting[0].target)}`
              : 'Tell me when it hits a price'}
        </Text>
      </Button>
      {isFocused && (isPressed || openParam === '1') ? (
        <AlertSheet alerts={waiting} mint={mint} onClose={handleClose} priceUsd={priceUsd} symbol={symbol} />
      ) : null}
    </>
  )
}
