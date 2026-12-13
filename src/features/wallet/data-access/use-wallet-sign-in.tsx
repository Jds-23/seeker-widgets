import { SignInOutput, type SignInPayload, type SolanaClusterId } from '@wallet-ui/react-native-kit'
import { useMutation } from '@tanstack/react-query'
import { createSignInPayload } from '@/features/wallet/util/create-sign-in-payload'
import { createSignInSession } from '@/features/wallet/util/create-sign-in-session'

export function useWalletSignIn({
  cluster,
  signIn,
}: {
  cluster: SolanaClusterId
  signIn: (signInPayload: SignInPayload) => Promise<SignInOutput>
}) {
  return useMutation({
    mutationFn: (statement: string) => {
      const session = createSignInSession()

      return signIn(createSignInPayload({ cluster, session, statement }))
    },
  })
}
