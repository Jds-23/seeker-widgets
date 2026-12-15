import { bindings, defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'solana-mapp-coingecko-proxy',
    entrypoint: 'src/index.ts',
    compatibilityDate: '2026-12-13',
    // Serves repeat requests without running the Worker. TTLs are set per route in src/index.ts.
    cache: { enabled: true },
    previewUrls: false,
    env: {
      COINGECKO_API_KEY: bindings.secret(),
      JUPITER_API_KEY: bindings.secret(),
      // Per IP and Cloudflare location. Approximate: counts sync slowly, so short bursts get through. The id only has to be unique in the Cloudflare account.
      RATE_LIMITER: bindings.rateLimit({ namespace: '7305124', simple: { limit: 120, period: 60 } }),
      GLOBAL_RATE_LIMITER: bindings.rateLimit({ namespace: '7305126', simple: { limit: 400, period: 60 } }),
    },
  },
})
