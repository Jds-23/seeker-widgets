import { createContext, type PropsWithChildren, useContext } from 'react'
import { View } from 'react-native'

import { Text } from '@/components/ui/text'

export type CoinFrom = 'whale'

const CoinFromContext = createContext<CoinFrom | undefined>(undefined)

export function parseCoinFrom(value: string | string[] | undefined): CoinFrom | undefined {
  return value === 'whale' ? value : undefined
}

export function CoinFromProvider({ children, from }: PropsWithChildren<{ from?: CoinFrom }>) {
  return <CoinFromContext.Provider value={from}>{children}</CoinFromContext.Provider>
}

export function useCoinFrom() {
  return useContext(CoinFromContext)
}

export function CoinUiFromBanner() {
  const from = useCoinFrom()

  if (from !== 'whale') {
    return null
  }
  return (
    <View accessible className="gap-0.5 rounded-[16px] border-2 border-foreground px-3.5 py-2.5">
      <Text className="font-strong">A big wallet bought this in the last hour</Text>
      <Text className="text-[13px]">From the Big Wallets widget. That data can be up to 30 min old.</Text>
    </View>
  )
}
