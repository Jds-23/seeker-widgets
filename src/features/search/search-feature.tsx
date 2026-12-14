import { router, useFocusEffect } from 'expo-router'
import { type PropsWithChildren, useCallback, useEffect, useState } from 'react'
import { Keyboard, View } from 'react-native'

import { useAddressSearch, useNameSearch } from './data-access/use-search'
import { SearchUiField } from './ui/search-ui-field'
import { SearchUiResults } from './ui/search-ui-results'
import { limitQuery, parseQuery } from './util/parse-query'

export function SearchFeature({ children }: PropsWithChildren) {
  const [text, setText] = useState('')
  const target = parseQuery(text)
  const byAddress = useAddressSearch(target)
  const byName = useNameSearch(target)
  const mint = byAddress.data
  const search = target.kind === 'address' ? byAddress : byName
  const isMissing = target.kind === 'none' || mint === null

  useEffect(() => {
    if (mint) {
      Keyboard.dismiss()
      router.push({ params: { mint }, pathname: '/coin/[mint]' })
    }
  }, [mint])

  useFocusEffect(
    useCallback(() => () => setText((current) => (parseQuery(current).kind === 'address' ? '' : current)), []),
  )

  return (
    <View className="gap-5">
      <SearchUiField onChange={(value) => setText(limitQuery(value))} value={text} />
      {text.trim() ? (
        <SearchUiResults
          error={search.isFetching || isMissing ? null : search.error}
          isShort={target.kind === 'short'}
          onRetry={() => void search.refetch()}
          results={isMissing ? [] : byName.data}
        />
      ) : (
        children
      )}
    </View>
  )
}
