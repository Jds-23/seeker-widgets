import { View } from 'react-native'

import { Text } from '@/components/ui/text'
import type { PortfolioSnapshot } from '@/features/portfolio/data-access/coingecko-portfolio'
import { useTokenLogos } from '@/features/portfolio/data-access/use-token-logos'
import { PortfolioHoldingRow, PortfolioOtherRow } from '@/features/portfolio/ui/portfolio-holding-row'

const SHOWN_HOLDINGS = 10

export function FollowUiHoldings({ snapshot }: { snapshot: PortfolioSnapshot }) {
  const holdings = snapshot.holdings.slice(0, SHOWN_HOLDINGS)
  const { data: logos } = useTokenLogos(holdings.map((holding) => holding.tokenAddress))
  const otherUsd = snapshot.totalUsd - holdings.reduce((sum, holding) => sum + holding.valueUsd, 0)
  const hasOther = otherUsd >= 0.01 && otherUsd > snapshot.totalUsd * 0.005

  if (holdings.length === 0 && !hasOther) {
    return <Text className="border-t border-border py-5">No coins yet</Text>
  }

  return (
    <View>
      {holdings.map((holding, index) => (
        <PortfolioHoldingRow
          holding={holding}
          key={`${holding.tokenAddress}-${index}`}
          logoUrl={logos?.[holding.tokenAddress]}
        />
      ))}
      {hasOther ? <PortfolioOtherRow valueUsd={otherUsd} /> : null}
    </View>
  )
}
