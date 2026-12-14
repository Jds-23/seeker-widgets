import { defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'tape-site',
    compatibilityDate: '2026-12-13',
    assets: { notFoundHandling: '404-page' },
    domains: ['gettape.fun', 'www.gettape.fun'],
    previewUrls: false,
    workersDev: false,
  },
})
