import { router, useLocalSearchParams } from 'expo-router'
import { useEffect } from 'react'
import { ActivityIndicator, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { CoinUiPage } from '@/features/coin/ui/coin-ui-page'
import { useAddressSearch, useSkrSearch } from '@/features/search/data-access/use-search'
import { SearchUiWallet } from '@/features/search/ui/search-ui-wallet'
import { limitQuery, parseQuery } from '@/features/search/util/parse-query'
import { useTheme } from '@/features/shell/data-access/use-theme'

export default function Share() {
  const { text } = useLocalSearchParams<{ text?: string }>()
  const target = parseQuery(limitQuery(text ?? ''))
  const { data: mint, isError, refetch } = useAddressSearch(target)
  const bySkr = useSkrSearch(target)
  const { foregroundColor } = useTheme()

  useEffect(() => {
    if (mint) {
      router.replace({ params: { mint }, pathname: '/coin/[mint]' })
    }
  }, [mint])

  if (target.kind === 'skr') {
    return (
      <CoinUiPage>
        <SearchUiWallet
          error={bySkr.isFetching ? null : bySkr.error}
          name={target.name}
          onRetry={() => void bySkr.refetch()}
          wallet={bySkr.data}
        />
      </CoinUiPage>
    )
  }
  if (target.kind === 'address' && mint !== null && !isError) {
    return (
      <CoinUiPage>
        <View className="items-center gap-3 py-10">
          <ActivityIndicator color={foregroundColor} />
          <Text>Finding the coin…</Text>
        </View>
      </CoinUiPage>
    )
  }
  return (
    <CoinUiPage>
      <View className="gap-3">
        <Text className="font-display text-[25px] leading-8" role="heading">
          {isError ? 'Could not look this up' : 'No Solana coin found in what you shared'}
        </Text>
        {isError ? (
          <Button onPress={() => void refetch()}>
            <Text>Try again</Text>
          </Button>
        ) : null}
        <Button onPress={() => router.replace('/')} variant={isError ? 'outline' : 'default'}>
          <Text>Search instead</Text>
        </Button>
      </View>
    </CoinUiPage>
  )
}
