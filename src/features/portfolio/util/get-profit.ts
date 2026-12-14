import type { PortfolioHolding } from '@/features/portfolio/data-access/coingecko-portfolio'

import { formatUsd } from './format-portfolio'

type ProfitInput = Pick<PortfolioHolding, 'averageBuyUsd' | 'balance' | 'valueUsd'>

export function getProfit({ averageBuyUsd, balance, valueUsd }: ProfitInput) {
  const costUsd = balance * (averageBuyUsd ?? 0)
  if (costUsd <= 0) {
    return null
  }
  const usd = valueUsd - costUsd
  const direction = Math.abs(usd) < 0.005 ? 'even' : usd > 0 ? 'up' : 'down'
  return {
    direction,
    pct: (usd / costUsd) * 100,
    text: direction === 'even' ? 'even' : `${direction} ${formatUsd(Math.abs(usd))}`,
  } as const
}
