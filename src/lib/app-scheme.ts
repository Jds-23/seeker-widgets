export const APP_SCHEME = 'tape'

export function coinUri(mintOrId: string) {
  return `${APP_SCHEME}://coin/${mintOrId}`
}
