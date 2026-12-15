export interface Env {
  COINGECKO_API_KEY: string
  FCM_SERVICE_ACCOUNT: string
  RATE_LIMITER: RateLimit
}

export interface AlertKey {
  token: string
  id: string
}

export interface Alert extends AlertKey {
  mint: string
  symbol: string
  target: number
  isAbove: boolean
  side: 'sell' | 'buy'
}

declare global {
  namespace Cloudflare {
    interface GlobalProps {
      mainModule: typeof import('./index')
      durableNamespaces: 'Alerts'
    }
  }
}
