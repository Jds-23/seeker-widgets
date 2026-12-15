import type { SignInPayload, SolanaClusterId } from '@wallet-ui/react-native-kit'

import * as Linking from 'expo-linking'
import { WalletSignInSession } from '@/features/wallet/util/create-sign-in-session'

export const APP_DOMAIN = 'gettape.fun'
export const APP_URI = Linking.createURL('/')
export const SIGN_IN_URI = 'https://gettape.fun'
export const EXPIRES_AT_SECONDS = 300

export function createSignInPayload({
  cluster,
  session,
  statement,
}: {
  cluster: SolanaClusterId
  session: WalletSignInSession
  statement: string
}): SignInPayload {
  const issuedAt = session.issuedAt.toISOString()
  const uri = SIGN_IN_URI

  return {
    chainId: cluster,
    domain: APP_DOMAIN,
    expirationTime: new Date(session.issuedAt.getTime() + EXPIRES_AT_SECONDS * 1000).toISOString(),
    issuedAt,
    nonce: session.nonce,
    notBefore: issuedAt,
    requestId: session.requestId,
    resources: [createAppResource('/settings'), createAppResource('/wallet')].sort(),
    statement,
    uri,
    version: '1',
  }
}
function createAppResource(path: string) {
  return `${APP_URI.replace(/\/$/, '')}${path}`
}
