import { useMutation, useQuery } from '@tanstack/react-query'
import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { cancelAlert } from '@/features/alerts/data-access/alert-actions'
import { getCachedPrices, type PriceAlert, useAllAlerts } from '@/features/alerts/data-access/alert-store'
import { refreshAlertPrices } from '@/features/alerts/data-access/coingecko-alerts'
import { formatPrice } from '@/features/memes/util/format-meme'
import { TokenLogo } from '@/features/portfolio/ui/portfolio-holding-row'
import { formatError } from '@/features/wallet/util/format-error'
import { getLogos } from '@/lib/logos'

function readCache() {
  return { logos: getLogos(), prices: getCachedPrices()?.data ?? {} }
}

export function AlertsUiList() {
  const alerts = useAllAlerts()
  const mints = [...new Set(alerts.map(({ mint }) => mint))].sort()
  const { data } = useQuery({
    enabled: mints.length > 0,
    placeholderData: readCache,
    queryFn: async () => {
      await refreshAlertPrices()
      return readCache()
    },
    queryKey: ['alert-prices', mints.join(',')],
  })

  if (alerts.length === 0) {
    return <Text className="border-t border-border py-5">No alerts yet. Open a coin to set one.</Text>
  }

  return (
    <View>
      {alerts.map((alert) => (
        <AlertRow
          alert={alert}
          key={alert.id}
          logo={data?.logos[alert.mint] ?? undefined}
          price={data?.prices[alert.mint]}
        />
      ))}
    </View>
  )
}

function getStatus({ hitPrice, target }: PriceAlert, price: number | undefined) {
  if (hitPrice !== undefined) {
    return `Hit at ${formatPrice(hitPrice)}`
  }
  return price ? `${(Math.abs(target / price - 1) * 100).toFixed(1)}% to go` : '—'
}

function AlertRow({ alert, logo, price }: { alert: PriceAlert; logo?: string; price?: number }) {
  const { mint, symbol, target } = alert
  const remove = useMutation({ mutationFn: () => cancelAlert(alert) })

  return (
    <View className="border-t border-border py-1.5">
      <View className="min-h-16 flex-row items-center gap-3">
        <Link asChild href={{ params: { mint }, pathname: '/coin/[mint]' }}>
          <Pressable className="flex-1 flex-row items-center gap-3 px-1 active:bg-accent" role="button">
            <TokenLogo key={logo} symbol={symbol} url={logo} />
            <View className="flex-1">
              <Text className="font-strong" numberOfLines={1}>
                {symbol} to {formatPrice(target)}
              </Text>
              <Text className="text-[13px]" numberOfLines={1}>
                Now {price ? formatPrice(price) : '—'} · {getStatus(alert, price)}
              </Text>
            </View>
          </Pressable>
        </Link>
        <Button disabled={remove.isPending} onPress={() => remove.mutate()} size="sm" variant="outline">
          <Text>{remove.isPending ? 'Removing…' : 'Remove'}</Text>
        </Button>
      </View>
      {remove.isError ? <Text className="px-1 text-[13px] text-destructive">{formatError(remove.error)}</Text> : null}
    </View>
  )
}
