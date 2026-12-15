import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { AppState } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { clearAlert } from '@/features/alerts/data-access/alert-actions'
import { useAlert } from '@/features/alerts/data-access/alert-store'
import { ALERTS_URL } from '@/features/alerts/data-access/alerts-api'
import type { Coin } from '@/features/coin/data-access/coingecko-coin'
import { formatPrice } from '@/features/memes/util/format-meme'

import { AlertSheet } from './alert-sheet'

export function AlertButton({ coin: { mint, priceUsd, symbol } }: { coin: Coin }) {
  const { alert: openParam } = useLocalSearchParams<{ alert?: string }>()
  const alert = useAlert(mint)
  const isFocused = useIsFocused()
  const router = useRouter()
  const [isPressed, setIsPressed] = useState(false)
  const isHit = alert?.hitPrice !== undefined

  useEffect(() => {
    if (!isHit || !isFocused) {
      return
    }
    function clearWhenSeen() {
      if (AppState.currentState === 'active') {
        clearAlert(mint)
      }
    }
    clearWhenSeen()
    const subscription = AppState.addEventListener('change', clearWhenSeen)
    return () => subscription.remove()
  }, [isFocused, isHit, mint])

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
        <Text>{alert && !isHit ? `Alert set for ${formatPrice(alert.target)}` : 'Tell me when it hits a price'}</Text>
      </Button>
      {isFocused && (isPressed || openParam === '1') ? (
        <AlertSheet alert={alert} mint={mint} onClose={handleClose} priceUsd={priceUsd} symbol={symbol} />
      ) : null}
    </>
  )
}
