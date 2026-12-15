import { bindings, defineConfig, exports } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'tape-alerts',
    entrypoint: 'src/index.ts',
    compatibilityDate: '2026-12-13',
    previewUrls: false,
    env: {
      COINGECKO_API_KEY: bindings.secret(),
      FCM_SERVICE_ACCOUNT: bindings.secret(),
      RATE_LIMITER: bindings.rateLimit({ namespace: '7305125', simple: { limit: 30, period: 60 } }),
    },
    exports: {
      Alerts: exports.durableObject({ storage: 'sqlite' }),
    },
  },
})
