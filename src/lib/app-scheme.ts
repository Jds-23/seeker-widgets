export const APP_SCHEME = 'tape'
export const WALLET_URI = `${APP_SCHEME}://wallet`
export const WIDGETS_URI = `${APP_SCHEME}://`

export function coinUri(mintOrId: string) {
  return `${APP_SCHEME}://coin/${mintOrId}`
}

export function alertUri(mint: string) {
  return `${coinUri(mint)}?alert=1`
}
