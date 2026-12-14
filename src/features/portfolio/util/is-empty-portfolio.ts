import type { PortfolioSnapshot } from '@/features/portfolio/data-access/coingecko-portfolio'

export function isEmptyPortfolio({ holdings, totalUsd }: PortfolioSnapshot) {
  return totalUsd === 0 && holdings.length === 0
}
