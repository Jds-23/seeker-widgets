import { View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import type { SearchResult } from '@/features/search/data-access/coingecko-search'
import { formatSearchError } from '@/features/search/util/format-search-error'
import { cn } from '@/lib/utils'

import { SearchUiRow } from './search-ui-row'

export function SearchUiResults({
  error,
  isShort,
  onRetry,
  results,
}: {
  error: Error | null
  isShort: boolean
  onRetry: () => void
  results: SearchResult[] | undefined
}) {
  const isEmpty = results?.length === 0

  return (
    <View className="gap-3">
      <Text
        accessibilityLiveRegion="polite"
        className={cn(error || isEmpty ? 'font-display text-[25px] leading-8' : 'text-[15px]')}
      >
        {getStatus({ error, isShort, results })}
      </Text>
      {error ? (
        <>
          <Text>{formatSearchError(error)}</Text>
          <Button onPress={onRetry}>
            <Text>Try again</Text>
          </Button>
        </>
      ) : isEmpty ? (
        <Text>Check the spelling, or paste the coin’s address. Brand new coins can take a minute to show up.</Text>
      ) : results ? (
        <>
          <View>
            {results.map((result) => (
              <SearchUiRow key={result.mint} result={result} />
            ))}
          </View>
          <Text className="text-[13px]">Names can be copied. Compare market cap and address.</Text>
          <Text className="text-[13px]">Powered by CoinGecko API · GeckoTerminal</Text>
        </>
      ) : null}
    </View>
  )
}

function getStatus({
  error,
  isShort,
  results,
}: {
  error: Error | null
  isShort: boolean
  results: SearchResult[] | undefined
}) {
  if (isShort) {
    return 'Type at least 2 characters.'
  }
  if (error) {
    return 'Search didn’t work'
  }
  if (!results) {
    return 'Searching…'
  }
  if (results.length === 0) {
    return 'No coin found'
  }
  return results.length === 1 ? '1 coin found' : `${results.length} coins found`
}
