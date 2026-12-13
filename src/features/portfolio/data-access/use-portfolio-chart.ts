import { useQuery } from '@tanstack/react-query'

import { fetchBackfill, type PortfolioSnapshot } from './coingecko-portfolio'
import {
  BACKFILL_MAX_AGE_MS,
  buildChartSeries,
  CHART_RANGES,
  type ChartRange,
  getStoredBackfill,
  setStoredBackfill,
} from './portfolio-store'

/**
 * Value-over-time series for the chart. Price history is cached in MMKV for a few hours so
 * reopening the screen costs no API calls; the series is rebuilt from it plus recorded snapshots.
 */
export function usePortfolioChart(snapshot: PortfolioSnapshot | null, range: ChartRange) {
  const address = snapshot?.address ?? null

  const backfill = useQuery({
    enabled: snapshot !== null,
    initialData: () => getStoredBackfill(range)?.points,
    initialDataUpdatedAt: () => getStoredBackfill(range)?.fetchedAt,
    queryFn: async () => {
      if (!snapshot) {
        return []
      }
      const points = await fetchBackfill(snapshot, CHART_RANGES[range])
      setStoredBackfill(range, snapshot.address, points)
      return points
    },
    queryKey: ['portfolio-backfill', address, range],
    retry: 1,
    staleTime: BACKFILL_MAX_AGE_MS,
  })

  return {
    error: backfill.error,
    isLoading: backfill.isLoading,
    // Recomputed on each render so new snapshots show up straight away; the arrays are small.
    points: buildChartSeries(range, backfill.data ?? [], snapshot),
  }
}
