import type { PortfolioSnapshot } from '@/features/portfolio/data-access/coingecko-portfolio'

export function isEmptyPortfolio({ holdings, top, totalUsd }: PortfolioSnapshot) {
  return totalUsd === 0 && (holdings ?? top).length === 0
}
