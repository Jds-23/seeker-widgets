import { useMutation } from '@tanstack/react-query'

import { renderCachedMemeWidgets } from '@/features/memes/widget/meme-widget-task-handler'
import { formatError } from '@/features/wallet/util/format-error'
import { renderCachedPortfolioWidgets } from '@/features/portfolio/widget/widget-task-handler'

import { fetchPortfolio } from './coingecko-portfolio'
import { setCachedSnapshot, setWatchedAddress } from './portfolio-store'

/** Start tracking an address: save it, fetch its portfolio and push the result to home-screen widgets. */
export function useTrackPortfolio() {
  return useMutation({
    mutationFn: async (address: string) => {
      setWatchedAddress(address)
      const snapshot = await fetchPortfolio(address)
      setCachedSnapshot(snapshot)
      return snapshot
    },
    onError: (error) => void renderCachedPortfolioWidgets(formatError(error)),
    onSuccess: () => {
      void renderCachedPortfolioWidgets()
      void renderCachedMemeWidgets()
    },
  })
}
